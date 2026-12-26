'use strict';
const $=id=>document.getElementById(id);
const shapes={
 heart:'M12 21 3 12C-2 5 7-1 12 6 17-1 26 5 21 12Z',
 bag:'M4 7h16l1 14H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
 arrow:'M3 12h17m-6-6 6 6-6 6',menu:'M3 5h18M3 12h18M3 19h18',
 leaf:'M4 19C0 6 11 7 21 3c0 10-4 19-17 16ZM2 22 15 10',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
 sort:'M7 3v18m-4-4 4 4 4-4M17 21V3m-4 4 4-4 4 4',
 plus:'M4 12h16M12 4v16',close:'M5 5l14 14M19 5 5 19',
 all:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 milk:'M4 7h16M6 7l2 14h8l2-14M5 4h14M13 4l2-3M11 14h.1M14 17h.1M10 18h.1',
 fruit:'M12 8C2 3-1 17 8 21l4-1 4 1C25 17 22 3 12 8ZM12 8Q11 2 18 2Q18 6 12 8Z',
 cup:'M3 6h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 8h2a3 3 0 0 1 0 6h-2M6 3h7'
};
function icon(id,n=20){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${shapes[id]}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(t=>t.innerHTML=icon(t.dataset.icon));
const drinks=[
 ['Trà sữa ô long',29000,1,'Trà rang thơm, sữa dịu béo','Bán chạy'],
 ['Matcha sữa tươi',35000,2,'Matcha đậm, hậu vị thanh','Mây chọn'],
 ['Trà đào cam sả',33000,3,'Đào mọng, sả thơm và cam tươi',''],
 ['Sữa khoai môn',32000,4,'Khoai môn bùi, sữa mịn màng',''],
 ['Matcha dâu tươi',42000,2,'Mứt dâu chua nhẹ, matcha béo','Món mới'],
 ['Sữa tươi đường đen',36000,4,'Sữa tươi và đường đen nấu chậm',''],
 ['Trà xoài nhiệt đới',37000,3,'Xoài chín ngọt, trà xanh mát',''],
 ['Ca cao kem muối',39000,4,'Ca cao đắng nhẹ, kem mặn mịn',''],
 ['Trà vải hoa hồng',35000,3,'Vải ngọt thanh, thoảng hương hồng','']
];
const cats=['Tất cả','Trà sữa','Matcha','Trà trái cây','Sữa & Ca cao'];
// Milk tea and fresh milk share some drinks in the catalog.
const V='tramayshop2',dlg=$('modal'),money=n=>n.toLocaleString('vi-VN')+' đ';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').trim();
let db={cart:[],fav:[],tickets:[],promo:false,seq:28},cat=0,only=false,timer,engine,edit=-1,cup;
try{Object.assign(db,JSON.parse(localStorage.getItem(V)))}catch{}
function notify(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',2600)}
function persist(){try{localStorage.setItem(V,JSON.stringify(db))}catch{notify('Trình duyệt chưa cho phép lưu dữ liệu.')}render()}
const steps=['new','making','ready','done'],states=['Chờ xác nhận','Đang pha','Sẵn sàng','Hoàn tất'];
// Offline preview or Flutter cold start. Dart takes over as soon as it is ready.
function unit(c){return drinks[c.id][1]+(c.size==='L'?5000:0)+5000*c.pearl+7000*c.jelly}
function calc(extra={}){
 const x={lines:db.cart,promo:db.promo,...extra};
 if(engine)return JSON.parse(engine(JSON.stringify(x)));
 const sum=x.lines.reduce((a,c)=>a+unit(c)*c.n,0),discount=x.promo&&sum>=99000?10000:0;
 return {sum,discount,due:sum-discount,count:x.lines.reduce((a,c)=>a+c.n,0),
 unit:x.cup?unit(x.cup):0,next:steps[steps.indexOf(x.status)+1],
 error:!x.name?.trim()?'Vui lòng nhập tên người nhận.':!/^0[0-9]{9}$/.test((x.phone||'').replaceAll(' ',''))?'Nhập 10 chữ số, bắt đầu bằng 0.':''}
}
window.connectTea=fn=>{engine=fn;render()};
const photo=id=>`<span aria-hidden="true" class="photo" style="--x:${id%3*50}%;--y:${Math.floor(id/3)*50}%"></span>`;
function home(){dlg.close();reset();window.scrollTo({top:0,behavior:'smooth'})}
function browse(){dlg.close();reset();$('menu').scrollIntoView({behavior:'smooth'})}
function reset(){cat=0;only=false;$('query').value='';$('sort').selectedIndex=0;render()}
function favorites(){browse();only=true;render()}
function toggle(i){db.fav=db.fav.includes(i)?db.fav.filter(x=>x!==i):[...db.fav,i];persist();notify(db.fav.includes(i)?'Đã lưu vào yêu thích':'Đã bỏ khỏi yêu thích')}
function render(){
 $('count').textContent=calc().count;
 document.querySelector('.actions button').classList.toggle('liked',only||!!db.fav.length);
 $('tabs').innerHTML=cats.map((s,i)=>`<button class="${cat===i&&!only?'selected':''}" onclick="cat=${i};only=false;render()">${icon(['all','milk','leaf','fruit','cup'][i],17)}${s}</button>`).join('');
 if(only)$('tabs').innerHTML='<button class="selected" onclick="reset()">Yêu thích ×</button>'+$('tabs').innerHTML;
 let ids=drinks.map((_,i)=>i).filter(i=>(!only||db.fav.includes(i))&&(!cat||drinks[i][2]===cat||(cat===1&&[3,5].includes(i)))&&fold(drinks[i][0]+' '+drinks[i][3]).includes(fold($('query').value)));
 const sort=$('sort').selectedIndex;
 if(sort)ids.sort((a,b)=>sort===3?drinks[a][0].localeCompare(drinks[b][0],'vi'):(drinks[a][1]-drinks[b][1])*(sort===1?1:-1));
 $('grid').innerHTML=ids.map(i=>{
 const [name,p,,info,tag]=drinks[i];
 return `<article class="card"><button class="item" onclick="configure(${i})">${photo(i)}<span class="name">${name}</span><span class="desc">${info}</span></button>
 ${tag?'<span class="badge">'+tag+'</span>':''}
 <button aria-label="Yêu thích ${name}" aria-pressed="${db.fav.includes(i)}" class="round fav ${db.fav.includes(i)?'liked':''}" onclick="toggle(${i})">${icon('heart',18)}</button>
 <div class="row between"><strong>${money(p)}</strong><button class="add" aria-label="Thêm ${name}" onclick="configure(${i})">${icon('plus')}</button></div></article>`
 }).join('')||empty(only&&!db.fav.length?'Chạm vào trái tim để lưu món yêu thích':'Chưa tìm thấy món phù hợp');
}
function empty(s){return `<div class="empty">${s}<button class="primary" onclick="browse()">Xem thực đơn</button></div>`}
function panel(title,content,foot='',back='dlg.close()'){
 dlg.innerHTML=`<div class="row top between"><h2 id="heading">${title}</h2><button aria-label="Đóng" class="round" onclick="${back}">${icon('close')}</button></div><div class="body">${content}</div>`+(foot?`<div class="bottom"><div id="err" class="error" role="alert"></div><div class="row">${foot}</div></div>`:'');
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
function links(){panel('Trà Mây',document.querySelector('nav').innerHTML+'<button onclick="orders(true)">Quầy pha chế · Demo</button>')}
function promo(){panel('Ưu đãi của Mây','<div class="box"><h3>Giảm 10.000 đ · MAY10</h3><p>Áp dụng cho đơn từ 99.000 đ khi nhận tại quầy. Mỗi đơn dùng một lần.</p></div>',`<button class="primary" onclick="db.promo=true;persist();if(db.cart.length)basket();else{browse();notify('Đã lưu mã MAY10 vào giỏ')}">Dùng mã MAY10</button>`)}
function stepper(n,fn,min){return `<div class="step"><button aria-label="Giảm" ${n<=min?'disabled':''} onclick="${fn}(-1)">−</button><b>${n}</b><button aria-label="Tăng" ${n>=20?'disabled':''} onclick="${fn}(1)">+</button></div>`}
function configure(id,row=-1){
 edit=row;cup=row<0?{id,size:'M',sugar:50,ice:100,pearl:false,jelly:false,n:1}:{...db.cart[row],n:1};
 panel(drinks[id][0],`<div class="row">${photo(id)}<div><strong>${money(drinks[id][1])}</strong><p>${drinks[id][3]}</p><small>Ảnh minh họa có thể kèm topping.</small></div></div><div id="choices"></div>`,'<div id="qty"></div><button class="primary" id="save" onclick="saveCup()"></button>',row<0?'dlg.close()':'basket()');
 choices()
}
function choices(){
 const group=(key,title,vals,labels)=>`<h3>${title}</h3><div class="opts">${vals.map((v,i)=>`<button class="${cup[key]===v?'selected':''}" onclick="cup.${key}='${v}'${key==='size'?'':'*1'};choices()">${labels?labels[i]:v+'%'}</button>`).join('')}</div>`;
 const topping=(k,t)=>`<button class="${cup[k]?'selected':''}" onclick="cup.${k}=!cup.${k};choices()">${cup[k]?'✓ ':''}${t}</button>`;
 $('choices').innerHTML=group('size','Kích cỡ',['M','L'],['M · 500 ml','L · 700 ml  +5.000 đ'])+group('sugar','Lượng đường',[0,30,50,70,100])+group('ice','Lượng đá',[0,50,100])+'<h3>Thêm topping</h3><div class="opts">'+topping('pearl','Trân châu đen +5.000 đ')+topping('jelly','Thạch +7.000 đ')+'</div>';
 $('qty').innerHTML=edit<0?stepper(cup.n,'adjust',1):'';
 $('save').textContent=(edit<0?'Thêm vào giỏ · ':'Sửa 1 ly · ')+money(calc({cup}).unit*cup.n)
}
function adjust(n){cup.n+=n;choices()}
function merge(lines,c){
 const old=lines.find(v=>['id','size','sugar','ice','pearl','jelly'].every(k=>v[k]===c[k]));
 if(old){if(old.n+c.n>20)return false;old.n+=c.n}else lines.push({...c});
 return true
}
function saveCup(){
 const lines=db.cart.map(c=>({...c}));
 if(edit>=0&&--lines[edit].n===0)lines.splice(edit,1);
 if(!merge(lines,cup))return $('err').textContent='Tối đa 20 ly cùng công thức.';
 db.cart=lines;persist();
 if(edit>=0)basket();else{dlg.close();notify('Đã thêm '+cup.n+' ly vào giỏ')}
}
function change(i,n){db.cart[i].n+=n;if(db.cart[i].n<=0)db.cart.splice(i,1);persist();const y=dlg.scrollTop;basket();dlg.scrollTop=y}
const summary=c=>[c.size,c.sugar+'% đường',c.ice+'% đá',c.pearl&&'Trân châu đen',c.jelly&&'Thạch'].filter(Boolean).join(' · ');
function lines(cart,active=false){return cart.map((c,i)=>`<div class="line"><div class="row">${photo(c.id)}<div class="details"><b>${c.n} × ${drinks[c.id][0]}</b><small>${summary(c)}</small></div><strong>${money(calc({cup:c}).unit*c.n)}</strong></div>
 ${active?`<div class="row between">${stepper(c.n,'v'+i,1).replaceAll('v'+i+'(','change('+i+',')}<button class="link" onclick="configure(${c.id},${i})">Sửa 1 ly</button><button class="link" onclick="change(${i},-20)">Xóa dòng</button></div>`:''}</div>`).join('')}
const totals=t=>`<div class="row between">Tạm tính <span>${money(t.sum)}</span></div>${t.discount?'<div class="row between">MAY10 <span>−10.000 đ</span></div>':''}<div class="row between total">Tổng cộng <span>${money(t.due)}</span></div>`;
function basket(){
 if(!db.cart.length)return panel('Giỏ hàng',empty('Giỏ hàng của bạn đang trống.'));
 const t=calc();
 panel('Giỏ hàng · '+t.count+' ly',lines(db.cart,true)+`<div class="box"><div class="row between"><b>MAY10 · Giảm 10.000 đ</b><button class="link" onclick="db.promo=!db.promo;persist();basket()">${db.promo?'Bỏ mã':'Áp dụng'}</button></div><small>${t.sum<99000?'Thêm '+money(99000-t.sum)+' để đủ điều kiện':db.promo?'Đã áp dụng ưu đãi':'Đơn đủ điều kiện'}</small></div>`+totals(t),'<button class="outline" onclick="browse()">Thêm món</button><button class="primary" onclick="checkout()">Đặt món · '+money(t.due)+'</button>')
}
function checkout(){
 panel('Nhận tại quầy',`<form id="order"><label>Người nhận<input class="field" id="customer" maxlength="45" placeholder="Ví dụ: An" required></label><label>Số điện thoại<input class="field" type="tel" id="phone" placeholder="0000000000" maxlength="16" required></label><label>Ghi chú cho quầy<textarea id="note" rows="2" maxlength="160" placeholder="Ví dụ: Để riêng topping"></textarea></label><div class="box">Thanh toán khi nhận món.<br><small>Bản thực hành lưu đơn trên trình duyệt này. Hãy dùng thông tin giả.</small></div>${totals(calc())}</form>`,'<button class="outline" onclick="basket()">Quay lại</button><button class="primary" form="order">Xác nhận đặt đơn</button>','basket()');
 $('order').onsubmit=e=>{
 e.preventDefault();
 const name=$('customer').value.trim(),phone=$('phone').value.trim(),t=calc({name,phone});
 if(t.error)return $('err').textContent=t.error;
 if(!db.cart.length)return basket();
 db.tickets.unshift({id:'TM'+String(db.seq++).padStart(3,'0'),name,tail:phone.slice(-3),note:$('note').value.trim(),time:new Date().toLocaleString('vi-VN'),lines:db.cart,status:'new',...t});
 db.cart=[];db.promo=false;persist();orders(false,true)
 }
}
function orders(staff=false,success=false){
 const stats=staff?`<div class="stats"><div>Đang xử lý<b>${db.tickets.filter(o=>['new','making','ready'].includes(o.status)).length} đơn</b></div><div>Đã thu<b>${money(db.tickets.reduce((v,o)=>v+(o.status==='done'?o.due:0),0))}</b></div></div>`:'';
 const html=db.tickets.map((o,i)=>{
 const n=steps.indexOf(o.status);
 return `<section class="box"><div class="row between"><strong>#${o.id} · ${esc(o.name)}</strong><b>${states[n]||'Đã hủy'}</b></div><small>${esc(o.time)} · SĐT ***${esc(o.tail)}</small>
 ${n<0?'':'<div class="track">'+states.map((s,j)=>'<span class="'+(j<=n?'done':'')+'">'+s+'</span>').join('')+'</div>'}
 ${lines(o.lines)}${o.note?'<p>Ghi chú: '+esc(o.note)+'</p>':''}${totals(o)}
 ${staff&&n>=0&&n<3?`<button class="primary wide" onclick="advance(${i})">${['Nhận đơn và pha','Đã pha xong','Đã giao và thu tiền'][n]}</button>`:''}
 <div class="row between">${!staff?`<button class="link" onclick="repeatOrder(${i})">Đặt lại</button>`:''}
 ${n===0?`<button class="link" onclick="cancelTicket(${i},${staff})">Hủy đơn</button>`:''}</div></section>`
 }).join('');
 panel(staff?'Quầy pha chế':success?'Đặt đơn thành công':'Đơn của tôi',`<small>${staff?'Chế độ mô phỏng trên thiết bị này':'Đọc mã đơn khi nhận món tại quầy.'}</small>`+stats+(html||empty('Chưa có đơn hàng.')),`<button class="outline" onclick="orders(${!staff})">${staff?'Đơn của tôi':'Quầy · Demo'}</button><button class="primary" onclick="browse()">Thực đơn</button>`)
}
function advance(i){const o=db.tickets[i];o.status=calc({status:o.status}).next||o.status;persist();orders(true)}
function cancelTicket(i,staff){if(confirm('Hủy đơn '+db.tickets[i].id+'?')){db.tickets[i].status='cancelled';persist();orders(staff)}}
function repeatOrder(i){const lines=db.cart.map(c=>({...c}));if(db.tickets[i].lines.every(c=>merge(lines,c))){db.cart=lines;persist();basket()}else $('err').textContent='Vượt 20 ly cùng công thức. Vui lòng kiểm tra giỏ.'}
window.addEventListener('scroll',()=>{const on=$('menu').getBoundingClientRect().top<120;document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i===Number(on)))});
window.addEventListener('storage',e=>{if(e.key===V&&e.newValue){db=JSON.parse(e.newValue);dlg.close();render();notify('Đã đồng bộ thay đổi từ thẻ khác')}});
render();
