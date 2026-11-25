import {test} from 'node:test'
import assert from 'node:assert/strict'
import type {Product,Series} from '../payload-types'
import {atlasProductImage,atlasProductSpecifications} from '../lib/product-truth'

const product=(values:Partial<Product>):Product=>({
 id:1,name:'UFS 测试型号',slug:'ufs-test',category:'UFS',publicationStatus:'published',createdAt:'2026-01-01',updatedAt:'2026-01-01',...values
})

test('产品参数只来自当前型号，不借用任何类目静态表',()=>{
 const specs=atlasProductSpecifications(product({capacity:'256GB',interface:'UFS 3.1',temperature:'-40°C~105°C',package:'BGA',nandFlash:'TLC',protocol:'UFS 3.1 HS-G4',voltage:'1.8V',dimensions:'11×13mm'}))
 assert.deepEqual(specs.map(row=>[row.label,row.value]),[
  ['存储容量','256GB'],['接口规范','UFS 3.1'],['协议','UFS 3.1 HS-G4'],['NAND 介质','TLC'],['工作温度','-40°C~105°C'],['封装形态','BGA'],['封装尺寸','11×13mm'],['工作电压','1.8V']
 ])
 const empty=atlasProductSpecifications(product({category:'Parallel NAND'}))
 assert.deepEqual(empty,[],'未知或未填参数必须留空，不能回退 eMMC')
})

test('产品图片只取当前型号或所属系列，不按类目借用 eMMC 图片',()=>{
 const image={id:10,url:'/media/ufs.webp',alt:'UFS 封装',width:1000,height:1000,createdAt:'',updatedAt:''}
 assert.equal(atlasProductImage(product({image})),image)
 assert.equal(atlasProductImage(product({category:'Parallel NAND',image:null})),null)
 const series:Series={id:2,name:'系列',slug:'series',category:'UFS',publicationStatus:'published',image,createdAt:'',updatedAt:''}
 assert.equal(atlasProductImage(product({series,image:null})),image)
})
