const TAU=Math.PI*2,rand=n=>{const x=Math.sin(n*113.27+81.1)*41739.5;return x-Math.floor(x)},plans=new Map();
export const WINNER_CELEBRATION_MS=12000;
function plan(cycle){if(plans.has(cycle))return plans.get(cycle);const bursts=Array.from({length:10},(_,burst)=>{const seed=burst+cycle*73;return {x:130+rand(seed+4)*1660,y:110+rand(seed+8)*330,particles:Array.from({length:56},(_,i)=>{const angle=i*TAU/56+rand(seed)*TAU;return {dx:Math.cos(angle),dy:Math.sin(angle),v:.6+rand(i+seed)*.4}})}}),confetti=Array.from({length:160},(_,i)=>{const seed=i+cycle*1000;return {launch:rand(seed)*2.3,x:rand(seed+12)*1920,speed:65+rand(seed+3)*55,turn:2+rand(seed)*3,alpha:.45+rand(seed)*.5,size:7+rand(seed)*7,seed}});for(const burst of bursts)prepareBurstPaths(burst);const value={bursts,confetti};plans.set(cycle,value);if(plans.size>16)plans.delete(plans.keys().next().value);return value}
// Retain vector geometry: the first reveal only transforms and draws prepared paths.
// Paths are tiny, resolution independent, and shared by live playback and exports.
function prepareBurstPaths(burst){
 if(typeof Path2D==='undefined')return;
 const streaks=new Path2D(),dots=new Path2D();
 for(let i=0;i<burst.particles.length;i++){
  const q=burst.particles[i],tail=Math.max(0,q.v-.075);
  streaks.moveTo(q.dx*q.v,q.dy*q.v);streaks.lineTo(q.dx*tail,q.dy*tail);
  if(i%6===0){dots.moveTo(q.dx*q.v+.006,q.dy*q.v);dots.arc(q.dx*q.v,q.dy*q.v,.006,0,TAU)}
 }
 burst.paths={streaks,dots};
}
let ribbon;
export function prepareWinnerCelebration(stage,cycle=0){plan(cycle);plan(cycle+1);if(!ribbon&&typeof Path2D!=='undefined'){ribbon=new Path2D();ribbon.moveTo(0,0);ribbon.bezierCurveTo(-12,8,12,22,-6,32)}}
export function drawWinnerCelebration(stage,elapsed,state){if(state&&!state.final)prepareWinnerCelebration(stage,state.cycle||0);if(!state?.confirmed||state.final||!state.entry?.winning)return;const age=(elapsed-state.entry.moveEndMs)/1000;if(age<0||age>11.6)return;const c=stage.ctx,w=stage.canvas.width,h=stage.canvas.height,s=Math.min(w/1920,h/1080),skin=stage.skin(),colors=[skin.gold||'#ffd781',skin.accent||'#82edff','#fff1cc','#f7a9c3'],fx=plan(state.cycle||0);c.save();c.setTransform(s,0,0,s,(w-s*1920)/2,(h-s*1080)/2);c.shadowBlur=0;c.globalCompositeOperation='screen';
 for(let burst=0;burst<fx.bursts.length;burst++){const t=age-burst*.72;if(t<0||t>3.1)continue;const {x,y,particles}=fx.bursts[burst],color=colors[burst%colors.length];if(t<.65){const p=t/.65;c.beginPath();c.moveTo(x,1080-p*(1080-y));c.lineTo(x,Math.min(1080,1080-p*(1080-y)+100));c.strokeStyle=color;c.globalAlpha=.2;c.lineWidth=9;c.stroke();c.globalAlpha=.95;c.lineWidth=2.5;c.stroke();continue}const life=(t-.65)/2.45,alpha=Math.pow(1-life,1.25),radius=230*(1-Math.pow(1-life,2));if(fx.bursts[burst].paths&&radius>.001){
 const paths=fx.bursts[burst].paths;
 c.save();c.translate(x,y+life*life*100);c.scale(radius,radius);
 c.strokeStyle=color;c.lineWidth=6/radius;c.globalAlpha=alpha*.18;c.stroke(paths.streaks);
 c.lineWidth=1.8/radius;c.globalAlpha=alpha*.95;c.stroke(paths.streaks);
 c.fillStyle='#fff6db';c.globalAlpha=alpha;c.fill(paths.dots);c.restore();
}else{c.beginPath();for(const particle of particles){const r=radius*particle.v,px=x+particle.dx*r,py=y+particle.dy*r+life*life*100;c.moveTo(px,py);c.lineTo(x+particle.dx*Math.max(0,r-18*(1-life)),y+particle.dy*Math.max(0,r-18*(1-life))+life*life*100)}c.strokeStyle=color;c.lineWidth=6;c.globalAlpha=alpha*.18;c.stroke();c.lineWidth=1.8;c.globalAlpha=alpha*.95;c.stroke();c.beginPath();for(let i=0;i<particles.length;i+=6){const q=particles[i],r=radius*q.v;c.moveTo(x+q.dx*r+1.4,y+q.dy*r+life*life*100);c.arc(x+q.dx*r,y+q.dy*r+life*life*100,1.4,0,TAU)}c.fillStyle='#fff6db';c.globalAlpha=alpha;c.fill()}
}
 c.globalCompositeOperation='source-over';const fade=Math.min(1,age*2,Math.max(0,(11.5-age)/2));for(let i=0;i<fx.confetti.length;i++){const q=fx.confetti[i],t=age-q.launch;if(t<0)continue;const y=-100+t*q.speed;if(y>1150)continue;c.save();c.translate(q.x+Math.sin(t*1.8+q.seed)*80,y);c.rotate(t*q.turn+q.seed);c.globalAlpha=fade*q.alpha;c.fillStyle=colors[i%colors.length];c.scale(Math.cos(t*4+q.seed),1);if(i%6===0){c.strokeStyle=colors[i%colors.length];c.lineWidth=3;if(ribbon)c.stroke(ribbon);else{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-12,8,12,22,-6,32);c.stroke()}}else c.fillRect(-q.size/2,-q.size,q.size,q.size*.55);c.restore()}c.restore()}