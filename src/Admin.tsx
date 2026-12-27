import { useState, type FormEvent } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { categories, digits, fa, money, normalize, photos, total, validName, type Food } from './model'
import { useStore } from './store'
import { Empty, go, Photo, Title } from './ui'
import { OrderCard } from './Orders'

export function Dashboard(){
  const {data:{orders}}=useStore()
  const dates=Array.from({length:7},(_,i)=>{
    const date=new Date()
    date.setDate(date.getDate()+i-6)
    const delivered=orders.filter(o=>o.stage===3&&new Date(o.time).toDateString()===date.toDateString())
    return { day:date.toLocaleDateString('fa-IR',{weekday:'short'}), amount:delivered.reduce((s,o)=>s+total(o.items),0), count:delivered.length }
  })
  const max=Math.max(...dates.map(d=>d.amount),1)
  const pending=orders.filter(o=>o.stage===0)
  return <>
    <Title>پیشخوان فروش</Title>
    <div className="split dashboard">
      <div className="panel stack">
        <h3>فروش هفت روز اخیر</h3>
        <div className="chart">{dates.map(({day,amount},i)=><div key={i} title={money(amount)}>
          <small>{fa(amount/1000)}</small><div style={{height:Math.max(3,amount/max*135)}}/><small>{day}</small></div>)}</div>
        <small>هزار تومان · سفارش‌های تحویل‌شده بر اساس روز ثبت</small>
      </div>
      <div className="stack">
        <div className="profile stack"><span>فروش امروز</span><h2>{money(dates[6].amount)}</h2><span>{fa(dates[6].count)} تحویل‌ شده · {fa(pending.length)} سفارش جدید</span></div>
        <a className="btn" href="#admin-orders">مشاهدهٔ سفارش‌ها</a><a className="btn soft" href="#admin-menu">مدیریت غذاها</a>
      </div>
    </div>
    <h2 className="sectionTitle">سفارش‌های جدید</h2>
    {pending.length?<div className="grid">{pending.map(o=><OrderCard order={o} admin key={o.id}/>)}</div>:<Empty title="سفارش جدیدی نیست"/>}
  </>
}
export function Management(){
  const {data:{foods},commit}=useStore()
  return <>
    <Title action={<a className="btn" href="#admin-edit/new"><Plus size={18}/>غذای جدید</a>}>مدیریت غذاها</Title>
    <div className="management">{foods.map(f=><div key={f.id} className="panel manage">
      <Photo food={f}/><div><h3>{f.name}</h3><span>{money(f.price)}</span></div>
      <label className="check"><input type="checkbox" checked={f.available} onChange={()=>commit(d=>({...d,foods:d.foods.map(row=>row.id===f.id?{...row,available:!row.available}:row)}),'موجودی به‌روز شد.')}/>{f.available?'موجود':'ناموجود'}</label>
      <a className="btn soft" href={'#admin-edit/'+f.id}><Pencil size={16}/>ویرایش</a>
    </div>)}</div>
  </>
}
export function Editor({id}:{id:string}){
  const {data,commit}=useStore()
  const add=id==='new'
  const original=data.foods.find(f=>f.id===id)
  const [photo,setPhoto]=useState(original?.photo||photos[0])
  const [error,setError]=useState('')
  if(!add&&!original)return <Empty title="غذا پیدا نشد"/>
  function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    const name=String(form.get('name')).trim(), desc=String(form.get('desc')).trim()
    const value=digits(String(form.get('price'))).replace(/[٬,]/g,'').trim()
    if(!validName(name)||!desc)return setError('نام و توضیحات غذا را کامل کن.')
    if(!/^\d+$/.test(value)||+value<1||+value>100000000)return setError('قیمت باید عدد صحیح بین ۱ تا ۱۰۰ میلیون تومان باشد.')
    if(data.foods.some(f=>f.id!==id&&normalize(f.name)===normalize(name)))return setError('غذایی با این نام وجود دارد.')
    const food:Food={id:add?'food-'+Date.now():id, name, desc, price:+value, photo, category:String(form.get('category')),available:form.has('available')}
    if(commit(d=>({...d,foods:add?[food,...d.foods]:d.foods.map(f=>f.id===id?food:f)}),'منو به‌روز شد.'))go('admin-menu')
  }
  return <div className="narrow">
    <Title>{add?'افزودن غذا':'ویرایش غذا'}</Title>
    <form className="panel stack" onSubmit={submit}>
      <label>نام غذا<input name="name" maxLength={60} defaultValue={original?.name}/></label>
      <label>توضیحات<input name="desc" maxLength={150} defaultValue={original?.desc}/></label>
      <label>قیمت به تومان<input name="price" inputMode="numeric" defaultValue={original?.price}/></label>
      <label>دسته‌بندی<select name="category" defaultValue={original?.category}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <div>تصویر غذا</div>
      <div className="gallery">{photos.map((s,i)=><button type="button" aria-pressed={s===photo} onClick={()=>setPhoto(s)} key={s}><img src={'/images/'+s+'.jpg'} alt={'تصویر '+fa(i+1)}/></button>)}</div>
      <label className="check"><input type="checkbox" name="available" defaultChecked={original?.available??true}/>موجود</label>
      {error&&<span className="red" role="alert">{error}</span>}
      <button>ذخیرهٔ تغییرات</button><a className="btn soft" href="#admin-menu">انصراف</a>
    </form>
  </div>
}
