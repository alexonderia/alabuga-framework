import type { Section, AFDocument } from './schema.js';
import { gridFrame } from './grid.js';

export function styleGrid(shell: HTMLElement, page: Section, kind: AFDocument['kind']) {
  const precisePanel=shell.querySelector<HTMLElement>(':scope > .af-panel')!;
  precisePanel.classList.toggle('af-precise-panel',page.widgets.some(widget=>widget.position.free));
  let bottom=0;
  for(const widget of page.widgets){
    if(!widget.position.free)continue;
    const p=widget.position,box=precisePanel.querySelector<HTMLElement>('[data-widget-id="'+widget.id+'"]')!;
    box.dataset.freePosition='';
    for(const [key,value] of Object.entries({x:p.col-1,y:p.row-1,width:p.width,height:p.height}))box.style.setProperty('--af-precise-'+key,String(value));
    box.style.gridColumn=`${Math.max(1,Math.floor(p.col))} / span ${Math.max(1,Math.ceil(p.width))}`;
    box.style.gridRow=`${Math.max(1,Math.floor(p.row))} / span ${Math.max(1,Math.ceil(p.height))}`;
    bottom=Math.max(bottom,(p.row-1+p.height)*(page.grid.rowHeight+page.grid.gap)-page.grid.gap);
  }
  precisePanel.style.setProperty('--af-precise-bottom',bottom+'px');
  if (!page.grid.frame) return;
  const f = gridFrame(page.grid), panel = shell.querySelector<HTMLElement>(':scope > .af-panel')!;
  shell.classList.add('af-layout-grid');
  for (const key of ['left', 'right', 'top', 'bottom'] as const)
    shell.style.setProperty('--af-grid-' + key, f[key] + 'px');
  shell.style.setProperty('--af-grid-width', f.width + 'px');
  shell.style.setProperty('--af-grid-height', f.height + 'px');
  shell.style.setProperty('--af-grid-content-height', f.contentHeight + 'px');
  const tablet = Math.min(page.grid.columns, page.grid.responsive?.tabletColumns ?? 12),
    mobile = Math.min(tablet, page.grid.responsive?.mobileColumns ?? 4);
  panel.style.setProperty('--af-grid-desktop-columns', String(page.grid.columns));
  panel.style.setProperty('--af-grid-tablet-columns', String(tablet));
  panel.style.setProperty('--af-grid-mobile-columns', String(mobile));
  for (const w of page.widgets) {
    const box = panel.querySelector<HTMLElement>('[data-widget-id="' + w.id + '"]')!;
    for (const [device, columns] of [['tablet', tablet], ['mobile', mobile]] as const) {
      const percent = w.responsive?.[device]?.width ?? (device === 'tablet' && w.position.width <= page.grid.columns / 2 ? 50 : 100);
      box.style.setProperty('--af-grid-' + device + '-span', String(Math.max(1, Math.min(columns, Math.round(columns * percent / 100)))));
    }
  }
  if (kind === 'presentation') return;
  shell.style.maxWidth = f.width + 'px';
}
