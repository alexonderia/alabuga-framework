import {test} from 'node:test';
import assert from 'node:assert/strict';
import {standardGrid, gridFrame, gridRows, remapSectionGrid} from '@alabuga/framework/grid';
import {validateDocument, type AFDocument} from '@alabuga/framework/schema';
import {makeComposition, compositionCatalog} from '@alabuga/framework/compositions';
import {applyLayoutVariant} from '@alabuga/framework/layout-variants';

test('Figma grid exactly fills 1720×856 inside a 1920×1080 frame',()=>{
 const grid=standardGrid(),f=gridFrame(grid);
 assert.equal(grid.columns*64+(grid.columns-1)*grid.gap, f.width-f.left-f.right);
 assert.equal(gridRows(grid),12);assert.equal(12*64+11*8,f.contentHeight);
 const section=makeComposition('blank','presentation');section.grid=grid;
 section.widgets=[{id:'bottom',type:'text',title:'',position:{col:24,row:12,width:1,height:1},content:[]}];
 const doc:AFDocument={schemaVersion:6,kind:'presentation',title:'Grid',pages:[section]};
 const valid=validateDocument(doc);assert.ok(valid.success);assert.equal(valid.data.schemaVersion,6);
 section.widgets[0].position.row=13;assert.equal(validateDocument(doc).success,false);
 doc.kind='page';assert.ok(validateDocument(doc).success);
 section.grid.frame!.left=1900;assert.equal(validateDocument(doc).success,false);
});

test('old documents retain their grid and the original 688px content boundary',()=>{
 const section=makeComposition('blank','presentation'),before=structuredClone(section.grid);
 const valid=validateDocument({schemaVersion:3,kind:'presentation',title:'Legacy',pages:[section]});
 assert.ok(valid.success);assert.equal(valid.data.schemaVersion,3);assert.deepEqual(valid.data.pages[0].grid,before);
 assert.equal(gridFrame(before).contentHeight,688);
});

test('all catalog compositions map to the standard grid without losing fields or overlaps',()=>{
 for(const kind of ['page','presentation'] as const)for(const [key]of compositionCatalog(kind)){
  const original=makeComposition(key,kind),mapped=remapSectionGrid(original,standardGrid(),kind);
  assert.deepEqual(mapped.widgets.map(({position,...rest})=>rest),original.widgets.map(({position,...rest})=>rest));
  const isolated=structuredClone(mapped);for(const w of isolated.widgets)if(w.type==='button')w.action={type:'link',href:'#'};
  assert.deepEqual(validateDocument({schemaVersion:6,kind,title:key,pages:[isolated]}).issues,[],kind+'/'+key);
 }
 const source=remapSectionGrid(makeComposition('split','presentation'),standardGrid(),'presentation');
 for(const variant of ['primary','stacked','asymmetric'] as const){
  const next=applyLayoutVariant(source,variant,'presentation');assert.deepEqual(next.grid,source.grid);
 }
});
