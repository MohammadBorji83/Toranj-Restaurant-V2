import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, checkout, setQty, digits, total, normalize } from '../src/model.ts'
import { save, read } from '../src/storage.ts'

function memory(){
  let value=null
  return {getItem:()=>value,setItem:(_,s)=>{value=s}}
}
const customer={name:'مهمان ترنج',phone:digits('۰۹۱۲۳۴۵۶۷۸۹')}
test('cart, status and prices survive reload, receipts keep their original price',()=>{
  const storage=memory()
  const data=read(storage)
  save(storage,data,setQty(setQty(data,'lamb',1),'koobideh',2))
  const cart=read(storage)
  assert.equal(cart.cart.koobideh,2)
  save(storage,cart,checkout(cart,customer))
  const placed=read(storage)
  assert.deepEqual(placed.cart,{})
  assert.equal(placed.customer.phone,'09123456789')
  const changed=structuredClone(placed)
  changed.orders[0].stage=1
  changed.foods[0].price=400000
  save(storage,placed,changed)
  const updated=read(storage)
  assert.equal(updated.orders[0].stage,1)
  assert.equal(updated.foods[0].price,400000)
  assert.equal(total(updated.orders[0].items),1115000)
})
test('unavailable food can be removed but cannot be purchased',()=>{
  const data=setQty(initial(),'koobideh',1)
  data.foods[0].available=false
  assert.throws(()=>checkout(data,customer))
  assert.throws(()=>setQty(data,'koobideh',2))
  assert.deepEqual(setQty(data,'koobideh',0).cart,{})
})
test('reject invalid quantities, bad phone numbers and duplicate empty purchases',()=>{
  const data=initial()
  assert.throws(()=>checkout(data,customer))
  assert.throws(()=>setQty(data,'dizi',100))
  assert.throws(()=>checkout(setQty(data,'dizi',1),{...customer,phone:'123'}))
})
test('malformed data, stale writes and failed writes do not replace saved content',()=>{
  const db=memory(),data=initial()
  save(db,data,setQty(data,'lamb',2))
  assert.throws(()=>save(db,data,data))
  const cart=read(db)
  assert.throws(()=>save(db,cart,{...cart,cart:{unknown:4}}))
  db.setItem=()=>{throw new Error('QuotaExceeded')}
  assert.throws(()=>save(db,cart,checkout(cart,customer)))
  assert.deepEqual(read(db),cart)
  for(const raw of ['{','null','{}','{"version":2}']){
    assert.throws(()=>read({getItem:()=>raw}))
  }
})
test('Persian and Arabic variants match',()=>{
  assert.equal(normalize('چلوكباب  کوبيده'),normalize('چلو کباب‌کوبیده'))
})
