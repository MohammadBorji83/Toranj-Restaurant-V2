import { initial, validate, type Data } from './model.ts'

export const key='toranj:v1'
type StorageApi=Pick<Storage,'getItem'|'setItem'>
export function read(storage:StorageApi) {
  const raw=storage.getItem(key)
  return raw===null ? initial() : validate(JSON.parse(raw))
}
export function save(storage:StorageApi, current:Data, next:Data) {
  if(read(storage).revision!==current.revision) throw Error('اطلاعات در صفحهٔ دیگری تغییر کرده. صفحه را تازه کنید.')
  const data=validate({...next, revision:current.revision+1})
  storage.setItem(key,JSON.stringify(data))
  return data
}
