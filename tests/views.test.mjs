import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { initial, checkout, setQty } from '../src/model.ts'

test('customer and management views render from the same saved order',async()=>{
  await build({logLevel:'error',build:{
    ssr:'src/main.tsx',outDir:'node_modules/.toranj-test',
    rolldownOptions:{output:{entryFileNames:'view.mjs'}}
  }})
  const {Restaurant}=await import('../node_modules/.toranj-test/view.mjs')
  const customer={name:'مهمان ترنج',phone:'09123456789'}
  const existing=checkout(setQty(initial(),'koobideh',1),customer)
  const data=setQty(existing,'chicken',2)
  globalThis.window={localStorage:{getItem:()=>JSON.stringify(data)}}
  const views={
    home:'سفره‌مان پهن است',menu:'جوجه زعفرانی','dish/lamb':'باقالی‌پلو',
    cart:'ادامهٔ سفارش',checkout:'مشخصات تحویل‌گیرنده',
    account:'مهمان ترنج','status/128':'پیگیری سفارش','success/128':'سفارش ثبت شد',
    admin:'فروش امروز','admin-orders':'تأیید و شروع پخت','admin-menu':'ویرایش',
    'admin-edit/new':'افزودن غذا','admin-edit/koobideh':'ویرایش غذا',
    'menu?q=پیتزا':'غذایی پیدا نشد','dish/missing':'این غذا در منو نیست'
  }
  for(const [route,text] of Object.entries(views)){
    globalThis.location={hash:'#'+route}
    const html=renderToStaticMarkup(createElement(Restaurant))
    assert.ok(html.includes(text),route)
    assert.ok(!html.includes('NaN'),route)
  }
  globalThis.window.localStorage.getItem=()=>'{'
  assert.match(renderToStaticMarkup(createElement(Restaurant)),/اطلاعات ترنج خوانده نشد/)
})
