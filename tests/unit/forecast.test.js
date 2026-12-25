import test from 'node:test'
import assert from 'node:assert/strict'
import {forecastAt} from '../../src/ocean/forecast.js'

const data={hourly_units:{sea_level_height_msl:'m'},hourly:{time:[0,3600,7200],sea_level_height_msl:[-2,1,0]}}
test('MSL forecast interpolates metres and reports the next hourly peak in Korea',()=>{
 assert.deepEqual(forecastAt(data,1800000),{level:-.5,trend:'상승',turn:'고점 약 10시'})
 assert.equal(forecastAt(data,3600000).trend,'하강')
})
test('No forecast outside coverage or over missing observations',()=>{
 for(const at of [-1,7200000])assert.equal(forecastAt(data,at),undefined)
 const gap=structuredClone(data)
 gap.hourly.sea_level_height_msl[1]=null
 assert.equal(forecastAt(gap,1000),undefined)
})
