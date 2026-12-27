import { Component, useEffect, useState, type ReactNode } from 'react'
import '@fontsource-variable/vazirmatn'
import './styles.css'
import { StoreProvider } from './store'
import { Brand, Empty, Header } from './ui'
import { Dish, Home, Menu } from './Menu'
import { Cart, History, Status } from './Orders'
import { Dashboard, Editor, Management } from './Admin'

class Boundary extends Component<{children:ReactNode}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    return this.state.failed?<main className="wrap empty">
      <h1>نمایش صفحه با مشکل روبه‌رو شد</h1>
      <button onClick={()=>location.reload()}>تلاش دوباره</button>
      <a href="/">خانه</a>
    </main>:this.props.children
  }
}
export function App(){
  const [hash,setHash]=useState(location.hash)
  const [path,query='']=hash.slice(1).split('?')
  const [route,id='']=(path||'home').split('/')
  useEffect(()=>{
    const update=()=>setHash(location.hash)
    window.addEventListener('hashchange',update)
    return ()=>window.removeEventListener('hashchange',update)
  },[])
  useEffect(()=>{
    document.title=(document.querySelector('h1')?.textContent||'رستوران سنتی')+' | ترنج'
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[path])
  const pages:Record<string,ReactNode>={
    home:<Home/>,menu:<Menu query={query}/>,dish:<Dish id={id} query={query}/>,
    cart:<Cart/>,checkout:<Cart confirming/>,account:<History/>,
    success:<Status id={id} success/>,status:<Status id={id} success={false}/>,
    admin:<Dashboard/>,'admin-orders':<History admin/>,'admin-menu':<Management/>,'admin-edit':<Editor id={id}/>
  }
  return <>
    <Header route={route}/>
    <main tabIndex={-1} className="wrap" key={path}>{Object.hasOwn(pages,route)?pages[route]:<Empty title="این صفحه پیدا نشد"/>}</main>
    <footer className="wrap spread"><Brand/><small>نسخهٔ نمایشی ترنج · سفارش‌ها فقط در این مرورگر ذخیره می‌شوند.</small></footer>
  </>
}
export function Restaurant(){
  return <Boundary><StoreProvider><App/></StoreProvider></Boundary>
}
