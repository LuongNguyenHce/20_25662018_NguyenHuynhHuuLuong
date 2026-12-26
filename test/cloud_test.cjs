const fs=require("fs"),vm=require("vm"),assert=require('assert');
const els={};
const get=id=>els[id]??={value:"",selectedIndex:0,classList:{toggle(){}},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){}};
const ctx=vm.createContext({document:{getElementById:get,querySelector:get,querySelectorAll(){return []}},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}},setTimeout(){},clearTimeout(){},confirm:()=>true,assert,console,TextEncoder,crypto:require("crypto").webcrypto});
const menu=[...fs.readFileSync('lib/shop.dart','utf8').matchAll(/id: '(.*?)', name: '(.*?)', price: (\d+)/g)].map(([,id,name,p],i)=>({id,name,price_m:+p,active:true,image_index:i,category_id:1}));
let req,trial=0;
ctx.window.supabase={createClient:()=>({from:t=>({select:async()=>({data:t==='products'?menu:t==='categories'?[]:[{id:'TC',active:true,price:5000},{id:'TH',active:true,price:7000}]})}),auth:{onAuthStateChange:()=>{}},rpc:async(fn,{op,payload:x})=>{
assert.equal(fn,'tramay_v3')
if(op==='place'){
 if(trial++===0){req=x.request;return {error:Error('offline')}}
 assert.equal(req,x.request);assert.equal(x.tail,'123');assert.equal(x.expected,97000);assert.equal(x.lines.length,2);assert.equal(x.lines[0].product,'OL');return {data:{id:'abb'}}
}
if(op==='queue')return {error:Error('STAFF_ONLY')}
if(op==='mine')return {data:[{uid:'12345678',name:'<An>',time:new Date(),tail:'123',sum:107000,discount:10000,due:97000,status:'new',lines:[{id:0,n:2,unit:39000,size:'L',ice:50,sugar:50,pearl:true,jelly:false}]}]}
}})};
for(const n of ['cloud','store'])vm.runInContext(fs.readFileSync('web/'+n+'.js','utf8'),ctx);
vm.runInContext(`(async()=>{
await menuFromCloud();assert(onlineMenu);assert.equal(available.size,9);
configure(0);cup.size='L';cup.ice=50;cup.pearl=true;adjust(1);saveCup();configure(0);cup.sugar=30;saveCup();basket();
assert.equal(calc().sum,107000);assert.equal(calc().count,3);
configure(0,0);cup.sugar=30;saveCup();assert.equal(db.cart.length,3);
configure(0,0);cup.sugar=30;saveCup();assert.equal(db.cart.length,2);
db.promo=true;assert.equal(calc().due,97000);checkout();assert(dlg.innerHTML.includes('Đăng nhập'));
account={id:'1',email:'test@example.org'};checkout();
$('customer').value='An';$('phone').value='0000000123';
const e={target:$('order'),preventDefault(){}};
await submitCloud(e);assert.equal(db.cart.length,2);
await submitCloud(e);assert.equal(db.cart.length,0);
assert(dlg.innerHTML.includes('&lt;An&gt;'));assert(dlg.innerHTML.includes('78.000'));assert(!localStorage[V].includes('An'));
repeatOrder(0);assert.equal(calc().sum,78000);
await orders(true);assert(dlg.innerHTML.includes('chưa được cấp quyền'));
console.log('PASS V3 mocked flow');
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1})
