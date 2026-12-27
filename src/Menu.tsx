import { useState } from 'react'
import { ArrowLeft, ArrowRight, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react'
import { categories, fa, money, normalize, setQty } from './model'
import { useStore } from './store'
import { Cards, Counter, Empty, go, Photo, Title } from './ui'

export function Home(){
  const {data:{foods}}=useStore()
  const picks=['koobideh','lamb','fesenjan'].map(id=>foods.find(f=>f.id===id)).filter(f=>!!f)
  const main=picks[0]??foods[0]
  return <>
    <section className="hero">
      <div className="intro">
        <div className="kicker"><span/>رستوران سنتی ترنج</div>
        <h1>سفره‌مان پهن است</h1>
        <p>از کباب روی آتش تا خورش جاافتاده</p>
        <a className="btn gold" href="#menu">دیدن منو و سفارش <ArrowLeft/></a>
      </div>
      <a className="dishArt" href={'#dish/'+main.id} aria-label={'مشاهدهٔ '+main.name}>
        <div className="dishPhoto"><Photo food={main} priority/></div>
        <div className="orbit" aria-hidden="true">{Array.from({length:12},(_,i)=>
          <i key={i} style={{transform:'rotate('+i*30+'deg)'}}><span>✦</span></i>)}</div>
      </a>
    </section>
    <div className="spread sectionTitle"><div><h2>از آشپزخانهٔ ترنج</h2><small>قیمت‌های نمونه به تومان</small></div>
      <a className="textLink" href="#menu">همهٔ غذاها <ArrowLeft size={20}/></a>
    </div>
    <Cards foods={picks}/>
    <section className="story"><img src="/toranj.svg" width="56" alt=""/><div><h2>قصهٔ ترنج</h2>
      <p>ترنج از دور هم نشستن شروع می‌شود. غذای دلخواهت را انتخاب کن و از آشپزخانه تا لحظهٔ تحویل، همراه سفارشت باش.</p></div></section>
  </>
}

export function Menu({query}:{query:string}){
  const {data:{foods}}=useStore()
  const params=new URLSearchParams(query)
  const search=params.get('q')||''
  const category=params.get('c')||'همه'
  const sort=params.get('sort')||''
  const cheap=params.has('cheap'),available=params.has('available')
  const [filters,setFilters]=useState(false)
  function change(key:string,v:string){
    if(v) params.set(key,v)
    else params.delete(key)
    history.replaceState(null, '', '#menu?'+params.toString())
    window.dispatchEvent(new Event('hashchange'))
  }
  const found=foods.filter(f=>(category==='همه'||category===f.category) &&
    normalize(f.name+f.desc).includes(normalize(search)) && (!cheap||f.price<=260000) && (!available||f.available))
  if(sort) found.sort((a,b)=>(a.price-b.price)*(sort==='asc'?1:-1))
  return <>
    <Title>منوی غذا</Title>
    <div className="search"><label><Search/><input placeholder="جستجو در منو…" aria-label="جستجو در منو" value={search} onChange={e=>change('q',e.target.value)}/>
      {search&&<button className="clear" aria-label="پاک کردن جستجو" onClick={()=>change('q','')}><X/></button>}</label>
      <button aria-expanded={filters} className={filters||cheap||available||sort?'':'soft'} onClick={()=>setFilters(!filters)}><SlidersHorizontal size={19}/>فیلتر</button></div>
    {filters&&<div className="filters panel">
      <label><input type="checkbox" checked={available} onChange={()=>change('available',available?'':'1')}/>فقط موجود</label>
      <label><input type="checkbox" checked={cheap} onChange={()=>change('cheap',cheap?'':'1')}/>تا ۲۶۰ هزار تومان</label>
      <select aria-label="مرتب‌سازی" value={sort} onChange={e=>change('sort',e.target.value)}><option value="">ترتیب پیش‌فرض</option><option value="asc">ارزان‌ترین</option><option value="desc">گران‌ترین</option></select>
      <a href="#menu" className="textLink">پاک کردن فیلترها</a>
    </div>}
    <div className="chips">{['همه',...categories].map(c=><button key={c} aria-pressed={category===c} onClick={()=>change('c',c)}>{c}</button>)}</div>
    <p className="results" role="status">{fa(found.length)} غذا</p>
    {found.length?<Cards foods={found} menuQuery={query}/>:<Empty title="غذایی پیدا نشد"><a className="btn" href="#menu">پاک کردن جستجو و فیلترها</a></Empty>}
  </>
}
export function Dish({id,query}:{id:string;query:string}){
  const {data,commit}=useStore()
  const f=data.foods.find(item=>item.id===id)
  if(!f)return <Empty title="این غذا در منو نیست"/>
  const qty=data.cart[f.id]||0
  return <>
    <Title action={<a className="textLink" href={query?"#menu?"+query:"#menu"}><ArrowRight size={18}/>منو</a>}>{f.name}</Title>
    <div className="detail"><div className="panel stack">
      <strong className="red">{f.category}</strong>
      <h2>{f.desc}</h2><p>یک پرس  ·  برای یک نفر</p>
      <h2>{money(f.price)}</h2>
      {!f.available?<strong className="red">فعلاً ناموجود</strong>:qty?
      <div className="spread"><Counter qty={qty} label={f.name} onChange={v=>commit(d=>setQty(d,id,v))}/><a className="btn" href="#cart">سبد خرید</a></div>:
      <button className="rust" onClick={()=>{if(commit(d=>setQty(d,id,1)))go('cart')}}><ShoppingBag/>افزودن به سبد</button>}
      <small>برای اطلاع از مواد حساسیت‌زا با رستوران تماس بگیر.</small>
    </div><div className="crop"><Photo food={f} priority/></div></div>
  </>
}
