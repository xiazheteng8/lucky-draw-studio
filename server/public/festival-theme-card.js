const variants=[
 {id:'festival-snow',name:'雪夜团圆',image:'/themes/theme-art-festival-snow-fu-v2.png'},
 {id:'festival-gala',name:'新春大典',image:'/themes/theme-art-festival-gala-couplets-v3.png'},
];

export function createFestivalThemeCard({selected=false,animation='festival-snow',onApply,thumbnail}){
 const card=document.createElement('article');card.className='theme-card festival-theme-card';card.dataset.themeId='festival';card.setAttribute('aria-label','春节贺岁，两种风格');card.setAttribute('aria-pressed',String(selected));
 const preview=document.createElement('div');preview.className='festival-split-preview';preview.setAttribute('aria-label','左右移动预览两种新春风格');
 const styleButtons=document.createElement('div');styleButtons.className='festival-style-buttons';styleButtons.setAttribute('role','group');styleButtons.setAttribute('aria-label','新春风格');
 const title=document.createElement('strong');title.textContent='春节贺岁';
 const hint=document.createElement('small');hint.textContent='左右移动看完整效果，点击下方按钮应用。触屏可先点选风格。';
 const apply=document.createElement('button');apply.type='button';apply.className='primary festival-apply';
 let current=variants.some(v=>v.id===animation)?animation:variants[0].id;
 function select(id){current=id;card.dataset.preview=id;for(const button of styleButtons.children)button.setAttribute('aria-pressed',String(button.dataset.animation===id));apply.textContent='切换主题 · '+variants.find(v=>v.id===id).name}
 for(const variant of variants){
  const image=document.createElement('img');image.className='festival-style-image '+variant.id;image.src=variant.image;image.alt=variant.name+'完整舞台预览';image.loading='lazy';preview.append(image);thumbnail?.(image,variant.id);
  const label=document.createElement('span');label.className='festival-half-label '+variant.id;label.textContent=variant.name;preview.append(label);
  const button=document.createElement('button');button.type='button';button.dataset.animation=variant.id;button.textContent=variant.name;button.addEventListener('focus',()=>select(variant.id));button.addEventListener('click',()=>select(variant.id));styleButtons.append(button);
 }
 const divider=document.createElement('span');divider.className='festival-split-divider';divider.setAttribute('aria-hidden','true');preview.append(divider);
 function fromPointer(event){const bounds=preview.getBoundingClientRect();select(event.clientX-bounds.left<bounds.width/2?'festival-snow':'festival-gala')}
 preview.addEventListener('pointermove',event=>{if(event.pointerType!=='touch')fromPointer(event)});
 preview.addEventListener('pointerdown',fromPointer);
 card.addEventListener('pointerleave',()=>{delete card.dataset.preview});
 card.addEventListener('focusout',event=>{if(!card.contains(event.relatedTarget))delete card.dataset.preview});
 apply.addEventListener('focus',()=>select(current));
 apply.addEventListener('click',()=>onApply(current,apply));
 card.append(preview,title,hint,styleButtons,apply);select(current);delete card.dataset.preview;
 return card;
}
