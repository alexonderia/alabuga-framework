import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDocument } from '@alabuga/framework/schema';
import { standardGrid } from '@alabuga/framework/grid';

const fixture = () => ({schemaVersion:6,kind:'presentation',title:'Precise',pages:[{id:'slide',title:'',grid:standardGrid(),widgets:[{id:'text',type:'text',title:'',content:[],position:{col:2.125,row:2.5,width:3.25,height:2.75,free:true}}]}]});
test('explicit precise placement retains decimals and opts into schema 7; legacy positions remain integral',()=>{
 const doc=fixture(),valid=validateDocument(doc);assert.ok(valid.success);assert.equal(valid.data.schemaVersion,7);assert.deepEqual(valid.data.pages[0].widgets[0].position,doc.pages[0].widgets[0].position);
 const invalid:any=fixture();delete invalid.pages[0].widgets[0].position.free;assert.equal(validateDocument(invalid).success,false);
 for(const p of [{col:-100},{row:-100},{width:.001},{height:100}]){const invalid=fixture();Object.assign(invalid.pages[0].widgets[0].position,p);assert.equal(validateDocument(invalid).success,false)}
});
test('precise placement supports canvas margins and deliberate overlaps without relaxing legacy checks',()=>{
 const doc=fixture();Object.assign(doc.pages[0].widgets[0].position,{col:0,row:0});doc.pages[0].widgets.push({...structuredClone(doc.pages[0].widgets[0]),id:'other'});assert.ok(validateDocument(doc).success);
 const invalid:any=fixture();invalid.pages[0].widgets[0].position={col:1,row:1,width:3,height:2};invalid.pages[0].widgets.push({...structuredClone(invalid.pages[0].widgets[0]),id:'other'});assert.equal(validateDocument(invalid).success,false);
});
