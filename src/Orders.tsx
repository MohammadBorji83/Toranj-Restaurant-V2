import { useState, type FormEvent } from 'react'
import { ArrowLeft, Check, Clock, MapPin, Trash2 } from 'lucide-react'
import { checkout, digits, fa, lines, money, setQty, stages, total, validName, validPhone, type Order, type Line } from './model'
import { useStore } from './store'
import { Counter, Empty, go, Photo, Title } from './ui'

function Summary({items}:{items:Line[]}){
  return <div className="panel stack">
    <div className="spread"><span>جمع غذا</span><strong>{money(total(items))}</strong></div>
    <div className="spread"><span>دریافت حضوری</span>رایگان</div>
    <hr/>
    <div className="spread"><b>مبلغ نهایی</b><strong>{money(total(items))}</strong></div>
  </div>
}
export function Cart({confirming=false}:{confirming?:boolean}){
  const {data,commit}=useStore()
  const items=lines(data)
  const [name,setName]=useState(data.customer.name)
  const [phone,setPhone]=useState(data.customer.phone)
  const [attempted,setAttempted]=useState(false)
  const invalid=items.some(f=>!f.available)
  const badName=!validName(name), badPhone=!validPhone(phone)
  function submit(e:FormEvent){
    e.preventDefault()
    setAttempted(true)
    if(badName||badPhone||invalid)return
    const saved=commit(d=>checkout(d,{name:name.trim(),phone}))
    if(saved)go('success/'+saved.orders[0].id)
  }
  return <>
    <Title>{confirming?'تأیید سفارش':'سبد خرید'}</Title>
    {!items.length?<Empty title="هنوز غذایی انتخاب نکردی"/>:<div className="split">
      <div className="stack">
        {items.map(f=><div key={f.id} className="panel cartrow">
          <Photo food={f}/>
          <div className="stack">
            <h3>{f.name}</h3>
            <strong>{money(f.price*f.qty)}</strong>
            {!f.available?<button className="rust" onClick={()=>commit(d=>setQty(d,f.id,0))}><Trash2 size={16}/>حذف غذای ناموجود</button>:
              confirming?<span>{fa(f.qty)} پرس</span>:<Counter qty={f.qty} label={f.name} onChange={v=>commit(d=>setQty(d,f.id,v))}/>}
          </div>
        </div>)}
        <a className="textLink" href={confirming?'#cart':'#menu'}>{confirming?'ویرایش سبد':'افزودن غذای دیگر'}<ArrowLeft size={18}/></a>
      </div>
      <div className="stack">
        <Summary items={items}/>
        {invalid?<p role="alert" className="red">غذای ناموجود را از سبد حذف کن.</p>:confirming?
          <form onSubmit={submit} className="stack panel" noValidate>
            <h3>مشخصات تحویل‌گیرنده</h3>
            <label>نام و نام خانوادگی<input autoComplete="name" required maxLength={60} value={name} onChange={e=>setName(e.target.value)} aria-invalid={attempted&&badName}/></label>
            {attempted&&badName&&<small role="alert" className="red">نام باید دست‌کم دو حرف داشته باشد.</small>}
            <label>شمارهٔ موبایل<input dir="ltr" type="tel" autoComplete="tel" required placeholder="09xxxxxxxxx" value={phone} onChange={e=>setPhone(digits(e.target.value).replace(/[ -]/g,''))} aria-invalid={attempted&&badPhone}/></label>
            {attempted&&badPhone&&<small className="red" role="alert">شمارهٔ ۱۱ رقمی با ۰۹ شروع می‌شود.</small>}
            <div className="note"><MapPin size={20}/>دریافت از رستوران و پرداخت هنگام تحویل</div>
            <small>برای آزمایش از اطلاعات نمونه استفاده کن. داده‌ها فقط در این مرورگر ذخیره می‌شوند.</small>
            <button type="submit" className="rust">ثبت سفارش نمایشی</button>
          </form>:<a className="btn" href="#checkout">ادامهٔ سفارش <ArrowLeft size={18}/></a>}
      </div>
    </div>}
  </>
}
export function OrderCard({order,admin=false}:{order:Order;admin?:boolean}){
  const {commit}=useStore()
  const {stage,id,items,time,customer}=order
  const date=new Date(time).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'})
  function reorder(){
    const next=commit(d=>items.reduce((acc,item)=>setQty(acc,item.id,(acc.cart[item.id]||0)+item.qty),d))
    if(next)go('cart')
  }
  return <article className="panel stack">
    <div className="spread"><h3>سفارش {fa(id)}</h3><span className="badge">{stages[stage]}</span></div>
    <small>{date}</small>
    {admin&&<b>{customer.name} · <bdi>{customer.phone}</bdi></b>}
    {items.map(f=><div className="spread" key={f.id}><span>{f.name} × {fa(f.qty)}</span><b>{money(f.price*f.qty)}</b></div>)}
    <hr/><div className="spread"><strong>مبلغ نهایی</strong><strong>{money(total(items))}</strong></div>
    {admin?(stage<3&&<button onClick={()=>commit(d=>({...d,orders:d.orders.map(o=>o.id===id?{...o,stage:o.stage+1}:o)}),'وضعیت سفارش به‌روز شد.')}>{['تأیید و شروع پخت','آمادهٔ دریافت شد','ثبت تحویل'][stage]}</button>):
    <div className="actions"><a className="btn" href={'#status/'+id}>پیگیری</a><button className="soft" onClick={reorder}>سفارش مجدد</button></div>}
  </article>
}
export function History({admin=false}:{admin?:boolean}){
  const {data:{orders,customer}}=useStore()
  const [active,setActive]=useState(false)
  const list=active?orders.filter(o=>o.stage<3):orders
  return <>
    <Title>{admin?'سفارش‌ها':'حساب من'}</Title>
    {!admin&&<div className="profile"><img src="/toranj.svg" width="54" alt=""/><div><h2>{customer.name||'مهمان ترنج'}</h2><bdi>{customer.phone||'حساب نمایشی'}</bdi></div></div>}
    <div className="spread sectionTitle"><h2>{admin?'مدیریت سفارش‌ها':'تاریخچهٔ سفارش‌ها'}</h2><label className="check"><input type="checkbox" checked={active} onChange={()=>setActive(!active)}/>فقط فعال</label></div>
    {list.length?<div className="grid">{list.map(o=><OrderCard key={o.id} order={o} admin={admin}/>)}</div>:<Empty title={active?'سفارش فعالی نیست':'هنوز سفارشی ثبت نشده'}/>}
  </>
}
export function Status({id,success}:{id:string;success:boolean}){
  const {data}=useStore()
  const order=data.orders.find(o=>String(o.id)===id)
  if(!order)return <Empty title="سفارش پیدا نشد"/>
  return <div className="narrow"><Title>{success?'سفارش ثبت شد':'پیگیری سفارش'}</Title>
    <div className="panel stack">
      <div className="profile"><img src="/toranj.svg" width="54" alt=""/><div><h2>سفارش {fa(order.id)}</h2>{money(total(order.items))} · حضوری</div></div>
      {success?<a href={'#status/'+id} className="btn gold">پیگیری سفارش<ArrowLeft size={18}/></a>:<>
        <ol>{stages.map((s,i)=><li className={i<=order.stage?'passed':''} aria-current={i===order.stage?'step':undefined} key={s}>{i<=order.stage?<Check/>:<Clock/>}{s}</li>)}</ol>
        <small>در نسخهٔ نمایشی، وضعیت از پنل مدیریت همین مرورگر تغییر می‌کند.</small>
        <a className="btn soft" href="#admin-orders">مدیریت سفارش‌ها</a>
      </>}
      <a className="textLink" href="#account">تاریخچهٔ سفارش‌ها</a>
    </div></div>
}
