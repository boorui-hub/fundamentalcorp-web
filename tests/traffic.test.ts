import {test} from 'node:test'
import assert from 'node:assert/strict'
import {trafficAccumulator,type TrafficEvent} from '../lib/traffic'

const now=new Date('2026-09-20T00:00:00Z')
const event=(overrides:Partial<TrafficEvent>={}):TrafficEvent=>({name:'pageview',createdAt:'2026-09-01T00:00:00Z',path:'/products',source:'direct',session:'session-1',...overrides})
test('traffic uses Shanghai month/day boundaries and counts sessions only from pageviews',()=>{
 const accumulator=trafficAccumulator(now)
 accumulator.add([event({createdAt:'2026-08-31T15:59:59Z'}),event({createdAt:'2026-08-31T16:00:00Z'}),event({createdAt:'2026-09-01T16:00:00Z'}),event({createdAt:'2026-09-30T16:00:00Z'}),event({name:'LCP',session:'performance-only',value:200}),event({createdAt:'invalid'})])
 const result=accumulator.result()
 assert.equal(result.views,2);assert.equal(result.previousViews,1);assert.equal(result.change,100);assert.equal(result.sessions,1)
 assert.equal(result.daily.length,30);assert.deepEqual(result.daily.slice(0,2),[{date:'2026-09-01',views:1},{date:'2026-09-02',views:1}])
 assert.equal(result.daily.reduce((sum,day)=>sum+day.views,0),result.views)
})
test('empty traffic and missing performance values stay unavailable rather than zero',()=>{
 const accumulator=trafficAccumulator(new Date('2024-02-15'))
 accumulator.add([event({name:'LCP',value:null}),event({name:'CLS',value:-1}),event({name:'INP',value:NaN})])
 const result=accumulator.result();assert.equal(result.daily.length,29);assert.equal(result.change,null)
 assert.ok(result.vitals.every(metric=>metric.p75===null&&metric.samples===0))
})
test('P75 uses valid samples, preserves zero CLS, and excludes previous-month samples',()=>{
 const accumulator=trafficAccumulator(now)
 accumulator.add([400,100,300,200].map(value=>event({name:'LCP',value})))
 accumulator.add([event({name:'LCP',value:Infinity}),event({name:'LCP',value:-5}),event({name:'LCP',value:9999,createdAt:'2026-08-20T00:00:00Z'}),event({name:'CLS',value:0}),event({name:'CLS',value:.05})])
 assert.deepEqual(accumulator.result().vitals[0],{name:'LCP',samples:4,p75:300})
 assert.deepEqual(accumulator.result().vitals[2],{name:'CLS',samples:2,p75:.05})
})
test('aggregation spans database pages, groups paths, and safely handles arbitrary source names',()=>{
 const accumulator=trafficAccumulator(now)
 accumulator.add(Array.from({length:500},()=>event({source:'__proto__',path:'/products?q=one'})))
 accumulator.add(Array.from({length:505},()=>event({source:'__proto__',path:'/products#specs',session:'session-2'})))
 const result=accumulator.result()
 assert.equal(result.views,1005);assert.equal(result.sessions,2)
 assert.deepEqual(result.pages,[{label:'/products',count:1005}]);assert.deepEqual(result.sources,[{label:'__proto__',count:1005}])
})
