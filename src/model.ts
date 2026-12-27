export const categories = ['کباب', 'خورش', 'پلویی', 'سنتی']
export const stages = ['ثبت سفارش', 'در حال آماده‌سازی', 'آمادهٔ دریافت', 'تحویل شد']
export const photos = ['koobideh','chicken','lamb','fesenjan','dizi','zereshk','soltani','ghormeh']
export const fa = (n: number) => n.toLocaleString('fa-IR')
export const money = (n: number) => fa(n) + ' تومان'
export const digits = (s: string) => s.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) % 16))
export const normalize = (s: string) => digits(s).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c\u064b-\u065f]/g,'').toLowerCase()

export type Food = {
  id: string
  name: string
  desc: string
  category: string
  photo: string
  price: number
  available: boolean
}
export type Cart = Record<string, number>
export type Customer = { name: string; phone: string }
export type Line = Food & { qty: number }
export type Order = { id: number; time: number; customer: Customer; items: Line[]; stage: number }
export type Data = { version: 1; revision: number; foods: Food[]; cart: Cart; orders: Order[]; customer: Customer }

function dish(index: number, name: string, desc: string, category: number, price: number): Food {
  return {id: photos[index], photo: photos[index], name, desc, category: categories[category], price: price * 1000, available: true}
}

export function initial(): Data {
  return {
    version: 1, revision: 0, customer: {name:'',phone:''}, orders: [], cart:{},
    foods: [
      dish(0, 'چلوکباب کوبیده', 'دو سیخ کباب، برنج زعفرانی و گوجه', 0, 320),
      dish(1, 'جوجه زعفرانی', 'سینهٔ مرغ، زعفران و لیموی تازه', 0, 285),
      dish(2, 'باقالی‌پلو با ماهیچه', 'ماهیچه، شوید و برنج ایرانی', 2, 475),
      dish(3, 'خورش فسنجان', 'گردوی آسیاب‌شده و رب انار', 1, 295),
      dish(4, 'دیزی سنگی', 'گوشت، نخود، سیب‌زمینی و نان', 3, 250),
      dish(5, 'زرشک‌پلو با مرغ', 'مرغ، زرشک و خلال بادام', 2, 260),
      dish(6, 'کباب سلطانی', 'کباب برگ و کوبیده با برنج', 0, 540),
      dish(7, 'قورمه‌سبزی', 'سبزی سرخ‌شده، لوبیا و لیمو', 1, 245)
    ]
  }
}
export const total = (items: Line[]) => items.reduce((sum,i) => sum + i.qty*i.price,0)
export const lines = (data: Data): Line[] => data.foods.filter(f=>data.cart[f.id]).map(f=>({...f, qty:data.cart[f.id]}))
export const validPhone = (phone: string) => /^09\d{9}$/.test(phone)
export const validName = (s:string) => typeof s === 'string' && s.trim().length >= 2 && s.length <= 60
const int = (n:number, min:number, max:number) => Number.isSafeInteger(n) && n>=min && n<=max
function validFood(f: Food) {
  return typeof f.id==='string' && /^[a-z0-9-]+$/.test(f.id) && !(f.id in Object.prototype) &&
    validName(f.name) && typeof f.desc==='string' && !!f.desc.trim() && f.desc.length<=150 &&
    categories.includes(f.category) && photos.includes(f.photo) && int(f.price,1,100000000) && typeof f.available==='boolean'
}
function validCustomer(c:Customer) {
  return validName(c.name) && typeof c.phone==='string' && validPhone(c.phone)
}
export function validate(data:Data):Data {
  if(data.version!==1 || !int(data.revision,0,Number.MAX_SAFE_INTEGER) ||
    !Array.isArray(data.foods) || !data.foods.length || !data.foods.every(validFood) ||
    new Set(data.foods.map(f=>f.id)).size!==data.foods.length ||
    !(data.customer.name==='' && data.customer.phone==='') && !validCustomer(data.customer) ||
    typeof data.cart!=='object' || Array.isArray(data.cart) ||
    !Object.entries(data.cart).every(([id,q])=>data.foods.some(f=>f.id===id) && int(q,1,99)) ||
    !Array.isArray(data.orders) || !data.orders.every(o=>int(o.id,1,999999999) && int(o.stage,0,3) &&
      int(o.time,1,8640000000000000) && validCustomer(o.customer) && Array.isArray(o.items) && o.items.length &&
      o.items.every((f:Line)=>validFood(f) && int(f.qty,1,99))) ||
    new Set(data.orders.map(o=>o.id)).size!==data.orders.length) throw Error('داده‌های ترنج معتبر نیستند.')
  return data
}
export function setQty(data:Data,id:string,qty:number):Data {
  const food=data.foods.find(f=>f.id===id)
  if(!food || (!food.available && qty>0)) throw Error('این غذا دیگر موجود نیست.')
  if(!int(qty,0,99)) throw Error('حداکثر تعداد هر غذا ۹۹ پرس است.')
  const cart={...data.cart}
  if(qty) cart[id]=qty
  else delete cart[id]
  return {...data,cart}
}
export function checkout(data:Data, customer:Customer):Data {
  const items=lines(data)
  if(!validCustomer(customer)) throw Error('نام و شماره موبایل را بررسی کنید.')
  if(!items.length || items.some(f=>!f.available)) throw Error('لطفاً سبد خرید را دوباره بررسی کنید.')
  const order={id:(data.orders[0]?.id ?? 127)+1, time:Date.now(), customer, items, stage:0}
  return {...data,orders:[order,...data.orders],cart:{},customer}
}
