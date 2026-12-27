import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { type Data } from './model'
import { key, read, save } from './storage'

type Store = {
  data:Data
  commit:(update:(current:Data)=>Data, message?:string)=>Data|undefined
  notify:(text:string, error?:boolean)=>void
}
const Context=createContext<Store | null>(null)
export function useStore(){
  const store=useContext(Context)
  if(!store) throw Error('Missing store')
  return store
}
function load(){
  try {return read(window.localStorage)} catch {return null}
}

export function StoreProvider({children}:{children:ReactNode}){
  const [data,setData]=useState(load)
  const latest=useRef(data)
  const [toast,setToast]=useState<{text:string;error:boolean}>()
  const notify=useCallback((text:string,error=false)=>setToast({text,error}),[])
  useEffect(()=>{
    if(!toast || toast.error) return
    const handle=setTimeout(()=>setToast(undefined),2800)
    return ()=>clearTimeout(handle)
  },[toast])
  useEffect(()=>{
    function sync(e:StorageEvent){
      if(e.key!==key && e.key!==null) return
      latest.current=load()
      setData(latest.current)
      notify('اطلاعات از صفحهٔ دیگر به‌روز شد.')
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[notify])
  function commit(update:(current:Data)=>Data,message?:string){
    const current=latest.current
    if(!current) return
    try {
      const next=save(window.localStorage,current,update(current))
      latest.current=next
      setData(next)
      if(message) notify(message)
      else setToast(undefined)
      return next
    } catch(e) {
      notify(e instanceof Error && !(e instanceof DOMException) && /[آ-ی]/.test(e.message)
        ? e.message : 'ذخیره انجام نشد. دسترسی و فضای ذخیره‌سازی مرورگر را بررسی کنید و دوباره تلاش کنید.',true)
    }
  }
  function recover(){
    if(!confirm('اطلاعات فعلی ترنج در این مرورگر پاک می‌شود. از شروع دوباره مطمئن هستید؟'))return
    try{localStorage.removeItem(key);location.reload()}catch{notify('مرورگر اجازهٔ دسترسی به حافظه را نمی‌دهد.',true)}
  }
  return <Context.Provider value={data?{data,commit,notify}:null}>
    {data?children:<main className="wrap empty">
      <h1>اطلاعات ترنج خوانده نشد</h1>
      <p>ممکن است حافظهٔ مرورگر غیرفعال یا اطلاعات ذخیره‌شده خراب باشد. چیزی را تغییر ندادیم.</p>
      <button onClick={()=>location.reload()}>تلاش دوباره</button>
      <button className="soft" onClick={recover}>پاک کردن داده‌های ترنج و شروع دوباره</button>
    </main>}
    {toast&&<div className={'toast '+(toast.error?'danger':'')} role={toast.error?'alert':'status'}>{toast.text}<button aria-label="بستن پیام" onClick={()=>setToast(undefined)}>×</button></div>}
  </Context.Provider>
}
