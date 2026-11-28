export function activityLogo(stage,x=69,y=59){
 const c=stage.ctx,skin=stage.skin();
 c.save();
 stage.avatar({avatar:stage.data.presentation?.logoImage||'/default-logo.jpg',name:'瞎'},x,y,24);
 c.font='600 13px "Microsoft YaHei",sans-serif';
 c.textAlign='center';
 c.lineJoin='round';c.strokeStyle='#23151c';c.lineWidth=3;
 c.strokeText('瞎折腾摇奖吧',x,y+42);
 c.fillStyle='#fff5df';c.fillText('瞎折腾摇奖吧',x,y+42);
 c.restore();
}

export function showsCandidateMessage(stage, state) {
 return Boolean(state.entry && ['comment', 'prompt', 'rejection'].includes(state.phase) &&
  (!state.entry.winning || ['youtube', 'comments'].includes(stage.data.sourceMode)));
}

// Comment draws have one card only. Do not briefly show the old nameplate
// while the avatar is still moving into its final position.
export function showsLegacyCandidateInfo(stage,state){
 return !['youtube','comments'].includes(stage.data.sourceMode)&&
  ['prompt','rejection'].includes(state.phase)&&!showsCandidateMessage(stage,state);
}

export function candidateMessage(stage,state,person,fallback){
 const entry=state.entry;
 if(!showsCandidateMessage(stage,state))return;
 const comment=['youtube','comments'].includes(stage.data.sourceMode);
 const body=comment?String(person?.text||'').trim():fallback;
 const reading = state.phase === 'comment';
 const heading = reading ? '评论展示' : entry.winning ? '恭喜中奖' : '本轮未中奖';
 if(entry.winning&&!comment)return;
 const c=stage.ctx,skin=stage.skin();
 const elapsed = Number.isFinite(state.elapsedMs) ? state.elapsedMs : stage.currentElapsed || 0;
 const progress = reading ? 0 : Math.max(0, Math.min(1, (elapsed - entry.moveEndMs) / 350));
 const blend = progress * progress * (3 - 2 * progress);
 const width = 920 + 160 * blend;
 const gold = reading ? '#e9eef5' : entry.winning ? '#ffe19a' : '#dce4ee';
 c.save();
 c.fillStyle=reading?'#233448':entry.winning?'#714319':'#354250';c.strokeStyle=gold;c.lineWidth=3;
 c.beginPath();c.roundRect(960-width/2,748,width,128,17);c.fill();c.stroke();
 c.textAlign='center';c.fillStyle=gold;c.font='700 30px "Microsoft YaHei", sans-serif';
 c.fillText(heading,960,777,946);
 c.fillStyle='#fff8e8';c.font='600 22px "Microsoft YaHei", sans-serif';
 c.fillText(stage.label(person),960,805,925);
 c.font='600 24px "Microsoft YaHei", sans-serif';
 const chars=Array.from(body||'这位参与者没有可展示的评论');
 let line='',lines=[];
 for(const char of chars){
  if(c.measureText(line+char).width>925){lines.push(line);line='';if(lines.length===2)break}
  line+=char;
 }
 if(lines.length<2&&line)lines.push(line);
 if(lines.length===2&&lines.join('').length<chars.join('').length)lines[1]=lines[1].slice(0,-1)+'…';
 lines.forEach((text,index)=>c.fillText(text,960,lines.length===1?845:834+index*26,925));
 c.restore();
}
