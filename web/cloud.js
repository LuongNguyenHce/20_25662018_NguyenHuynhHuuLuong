// Publishable key only. No database password or server secrets in this file.
const sb = window.supabase?.createClient(
  'https://vfokhvwdzbvwqlpknhvl.supabase.co',
  'sb_publishable_u4B_QcMARhlikWAt5C6X9w_L8hEV5zr'
);
const codes=['OL','MA','DA','KM','MD','DD','XO','CC','VA'];
let account=null, onlineMenu=false,available=new Set(),tc=5000,th=7000;
let tickets=[],loadingOrders=0,posting=false;
async function menuFromCloud(){
  const bar=$('cloud');
  bar.textContent='Đang cập nhật thực đơn…';
  try{
    const rows=await Promise.all(['products','categories','toppings'].map(async table=>{
      const r=await sb.from(table).select('*');
      if(r.error)throw r.error;
      return r.data;
    }));
    const [products,groups,extras]=rows;
    const live=new Set();
    for(const p of products){
      const i=codes.indexOf(p.id);
      if(i<0||p.image_index!==i||!p.active)continue;
      drinks[i][0]=esc(p.name);drinks[i][1]=p.price_m;drinks[i][2]=p.category_id;live.add(i);
    }
    for(const g of groups)if(g.id>=1&&g.id<=4)cats[g.id]=esc(g.name);
    tc=extras.find(x=>x.id==='TC'&&x.active)?.price??null;
    th=extras.find(x=>x.id==='TH'&&x.active)?.price??null;
    available=live;onlineMenu=true;
    bar.textContent='●  Đã đồng bộ · '+live.size+' món đang bán';
    render();
  }catch{
    onlineMenu=false;
    bar.innerHTML='Chưa kết nối được Supabase. Chỉ xem thực đơn. <button onclick="location.reload()">Thử lại</button>';
  }
}
function failure(e){
 const msg=e?.message||'';
 const errors={
 STAFF_ONLY:'Tài khoản này chưa được cấp quyền pha chế.',
 PRICE_CHANGED:'Giá đã thay đổi. Tải lại trang để xem giá mới.',
 OUT_OF_STOCK:'Một món hoặc topping đã hết. Tải lại thực đơn giúp Mây nhé.',
 REFRESH_ORDER:'Đơn đã thay đổi. Hãy làm mới danh sách.',
 INVALID_CART:'Mỗi đơn cần từ 1 đến 50 dòng.',
 'Invalid login credentials':'Email hoặc mật khẩu chưa đúng.',
 'Email not confirmed':'Hãy xác nhận email rồi đăng nhập.',
 'User already registered':'Email đã đăng ký. Hãy đăng nhập.'
 };
 return errors[msg]||(e?.code==='PGRST202'?'Chưa tìm thấy hàm tramay_v3. Kiểm tra bước SQL.':
 msg.includes('rate limit')?'Đã gửi quá nhiều lần. Vui lòng thử lại sau.':'Không thực hiện được. Kiểm tra mạng và đăng nhập lại.');
}
async function rpc(op,payload={}){
 const {data,error}=await sb.rpc('tramay_v3',{op,payload});
 if(error)throw error;
 return data;
}
function login(target='mine',signup=false){
 if(!sb)return notify('Chưa tải được Supabase. Hãy thử tải lại trang.');
 panel(signup?'Tạo tài khoản':'Đăng nhập',
  '<form id="authform"><label>Email<input class="field" id="email" type="email" autocomplete="email" required></label><label>Mật khẩu<input class="field" type="password" id="pw" minlength="8" autocomplete="'+(signup?'new-password':'current-password')+'" required></label><small>Dùng tài khoản Trà Mây để xem đơn trên nhiều thiết bị. Mật khẩu từ 8 ký tự.</small></form>',
  '<button class="outline" id="switchAuth">'+(signup?'Đã có tài khoản':'Đăng ký')+'</button><button class="primary" id="authgo" form="authform">'+(signup?'Tạo tài khoản':'Đăng nhập')+'</button>');
 $('switchAuth').onclick=()=>login(target,!signup);
 $('authform').onsubmit=async e=>{
   e.preventDefault();
   const form=e.target;
   const creds={email:$('email').value.trim(),password:$('pw').value};
   $('authgo').disabled=true;
   try{
     const {data,error}=signup?await sb.auth.signUp({...creds,options:{emailRedirectTo:location.origin+'/'}}):await sb.auth.signInWithPassword(creds);
     if(error)throw error;
     if(!dlg.open||$('authform')!==form)return;
     if(!data.session){
       panel('Kiểm tra email','Nếu email chưa được đăng ký, hãy mở thư xác nhận và bấm vào liên kết. Sau đó quay lại đăng nhập.','<button class="primary" id="again">Đăng nhập</button>');
       $('again').onclick=()=>login(target);return;
     }
     account=data.session.user;
     if(target==='pay')checkout();else orders(target==='queue');
   }catch(err){if($('authform')===form){$('err').textContent=failure(err);$('authgo').disabled=false}}
 };
}
async function logout(){
 try{const {error}=await sb.auth.signOut({scope:'local'});if(error)throw error;
 account=null;tickets=[];dlg.close();notify('Đã đăng xuất')}
 catch{notify('Không thể đăng xuất, hãy thử lại.')}
}
function canSell(c){return available.has(c.id)&&(!c.pearl||tc!==null)&&(!c.jelly||th!==null)}
async function submitCloud(e){
 e.preventDefault();
 if(posting||!db.cart.length)return;
 const form=e.target,name=$('customer').value.trim(),phone=$('phone').value.trim(),t=calc({name,phone});
 if(t.error)return $('err').textContent=t.error;
 if(!onlineMenu||!db.cart.every(canSell))return $('err').textContent='Có món hoặc topping chưa sẵn sàng. Hãy xem lại giỏ.';
 const lines=db.cart.map(c=>({...c,product:codes[c.id]}));
 const snapshot=JSON.stringify(db.cart);
 const payload={lines,name,tail:phone.replaceAll(' ','').slice(-3),note:$('note').value.trim(),promo:t.discount?'MAY10':null,expected:t.due};
 posting=true;
 const submit=$('place');
 submit.disabled=true;submit.textContent='Đang gửi…';
 try{
   // Keep only a fingerprint and a retry ID. A network retry cannot create a second ticket.
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([account.id,payload])));
   const key='tm-retry-'+Array.from(new Uint8Array(hash)).join('.');
   payload.request=localStorage.getItem(key)||crypto.randomUUID();
   localStorage.setItem(key,payload.request);
   const result=await rpc('place',payload);
   if(!result?.id)throw Error();
   if(snapshot===JSON.stringify(db.cart)){db.cart=[];db.promo=false;persist()}
   localStorage.removeItem(key);
   if(dlg.open&&$('order')===form)await orders(false,true);else notify('Đã nhận đơn. Xem Đơn của tôi.');
 }catch(err){
   const message=failure(err)+' Kiểm tra Đơn của tôi trước khi thử lại.';
   if($('order')===form)$('err').textContent=message;else notify(message);
 }finally{posting=false;submit.disabled=false;submit.textContent='Xác nhận đặt đơn'}
}
async function orders(staff=false,success=false){
 if(!account)return login(staff?'queue':'mine');
 const seq=++loadingOrders;
 panel(success?'Đặt đơn thành công':'Đơn hàng','<p id="waiting">Đang tải danh sách…</p>');
 const marker=$('waiting');
 try{
   const rows=await rpc(staff?'queue':'mine');
   if(seq!==loadingOrders||!dlg.open||$('waiting')!==marker)return;
   tickets=rows.map(o=>({...o,id:'TM-'+o.uid.slice(0,8).toUpperCase(),time:new Date(o.time).toLocaleString('vi-VN')}));
   drawOrders(staff,success);
 }catch(e){
   if(seq!==loadingOrders||!dlg.open||$('waiting')!==marker)return;
   panel(success?'Đã nhận đơn':'Đơn hàng',failure(e),'<button class="outline" onclick="logout()">Đăng xuất</button><button class="primary" onclick="orders()">Đơn của tôi</button>');
 }
}
async function updateTicket(i,staff,cancel=false){
 const o=tickets[i];
 if(cancel&&!confirm('Hủy đơn '+o.id+'?'))return;
 try{
   await rpc(cancel?'cancel':'next',{uid:o.uid,status:o.status});
   if(dlg.open)orders(staff);
 }catch(e){if($('err'))$('err').textContent=failure(e)}
}
async function boot(){
 render();
 if(sb){
   sb.auth.onAuthStateChange((event,session)=>{
     if(account&&account.id!==session?.user?.id){tickets=[];loadingOrders++;dlg.close()}
     account=session?.user||null;
   });
 }
 await menuFromCloud();
}
