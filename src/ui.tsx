import { useState, type ReactNode } from 'react'
import { ArrowLeft, ImageOff, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { fa, money, setQty, type Food } from './model'
import { useStore } from './store'

export function go(path:string) {location.hash=path}
export function Brand(){
  return <a className="brand" href="#home"><img src="/toranj.svg" width="48" height="48" alt=""/>ترنج</a>
}
export function Header({route}:{route:string}){
  const {data}=useStore()
  const admin=route.startsWith('admin')
  const count=Object.values(data.cart).reduce((a,b)=>a+b,0)
  const links=admin?[['admin','پیشخوان'],['admin-orders','سفارش‌ها'],['admin-menu','مدیریت غذا']]:
    [['home','خانه'],['menu','منوی غذا'],['account','حساب من'],['admin','پنل مدیریت']]
  const active=route==='dish'?'menu':route==='admin-edit'?'admin-menu':route
  return <header><div className="wrap bar">
    <Brand/>
    <nav aria-label="ناوبری اصلی">{links.map(([k,label])=><a key={k} href={'#'+k} aria-current={active===k?'page':undefined}>{label}</a>)}</nav>
    {admin?<a className="btn soft" href="#home">خروج از پنل</a>:<a className="btn cart" href="#cart"><ShoppingBag size={20}/>سبد خرید{count>0&&<b>{fa(count)}</b>}</a>}
  </div></header>
}
export function Title({children,action}:{children:ReactNode;action?:ReactNode}){
  return <div className="spread title"><div><h1>{children}</h1><small>نسخهٔ نمایشی  ·  اطلاعات و قیمت‌ها نمونه‌اند</small></div>{action}</div>
}
export function Photo({food,priority=false}:{food:Food;priority?:boolean}){
  const [error,setError]=useState(false)
  return error?<span className="fallback"><ImageOff/>تصویر در دسترس نیست</span>:
    <img src={'/images/'+food.photo+'.jpg'} alt={food.name} loading={priority?'eager':'lazy'} onError={()=>setError(true)}/>
}
export function Empty({title,children}:{title:string;children?:ReactNode}){
  return <div className="empty panel"><img src="/toranj.svg" width="64" alt=""/><h2>{title}</h2>{children??<a className="btn" href="#menu">دیدن منو<ArrowLeft/></a>}</div>
}
export function Counter({qty,onChange,label,limit=99}:{qty:number;onChange:(value:number)=>void;label:string;limit?:number}){
  return <div className="counter">
    <button disabled={qty>=limit} aria-label={'افزایش '+label} onClick={()=>onChange(qty+1)}><Plus/></button>
    <b>{fa(qty)}</b>
    <button className="soft" aria-label={(qty===1?'حذف ':'کاهش ')+label} onClick={()=>onChange(qty-1)}>{qty===1?<Trash2 size={18}/>:<Minus/>}</button>
  </div>
}
export function Cards({foods,menuQuery}:{foods:Food[];menuQuery?:string}){
  const {data,commit}=useStore()
  return <div className="grid">{foods.map(f=>{
    const qty=data.cart[f.id]||0
    return <article className="food panel" key={f.id}>
      <a href={'#dish/'+f.id+(menuQuery?'?'+menuQuery:'')}><div className="crop"><Photo food={f}/></div>
        <div className="foodText"><h3>{f.name}</h3><p>{f.desc}</p></div></a>
      <div className="spread price"><strong>{money(f.price)}</strong>
        {!f.available?<span className="red">ناموجود</span>:qty?
        <Counter qty={qty} label={f.name} onChange={v=>commit(d=>setQty(d,f.id,v))}/>:
        <button aria-label={'افزودن '+f.name} onClick={()=>commit(d=>setQty(d,f.id,1),'به سبد خرید اضافه شد.')}><Plus/></button>}
      </div>
    </article>
  })}</div>
}
