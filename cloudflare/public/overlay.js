
import {renderFullscreenStage} from './responsive-live.js?v=20261128-live-surface2';
import './local-activities.js?v=20261129-comment-flash1';
import {attachActivityJournal} from './activity-replay-journal.js?v=20261129-comment-flash1';
import {revealProgress,reuseDrawTimeline} from './draw-timeline.js?v=20261129-comment-flash1';
import {WaitingInteraction} from './waiting-interaction.js?v=20261122-replay10';
import {LuckyStage,StageMusic} from './stage.js?v=20261130-obs-full-motion1';
// Render at the actual display resolution instead of forcing a 4K surface on every laptop.
const liveCanvas=document.querySelector('#stage');
function fitLiveSurface(){const ratio=1,width=Math.max(1280,Math.min(1920,Math.round(Math.max(innerWidth,innerHeight*16/9)*ratio/16)*16));if(liveCanvas.width!==width){liveCanvas.width=width;liveCanvas.height=width*9/16;return true}return false}
fitLiveSurface();
const params=new URLSearchParams(location.search),id=params.get('id')||location.pathname.split('/').pop(),token=params.get('token'),stage=new LuckyStage(document.querySelector('#stage')),music=new StageMusic();let data,start=null,lastSignature='',busy=false,controlCsrf='',controlBusy=false,sceneSignature='',pendingLoad=false;
// OBS is a broadcast output. Use the original choreography despite OS motion preferences.
if (window.obsstudio || params.get('motion') === 'full') stage.reduced = false;
const viewport=document.createElement('main');viewport.className='stage-viewport';viewport.setAttribute('aria-label','抽奖舞台');stage.canvas.before(viewport);viewport.append(stage.canvas);document.body.prepend(document.querySelector('#controls'));document.body.append(document.querySelector('#socialLinks'));
async function load(){if(busy){pendingLoad=true;return}busy=true;try{const r=await fetch(`/api/overlay/${id}?token=${encodeURIComponent(token||'')}`,{cache:'no-store'});if([403,404].includes(r.status))await recording?.discard();if(!r.ok)throw Error(`接口 ${r.status}`);const d=await r.json();const signature=JSON.stringify(d);if(signature!==lastSignature){const nextSceneSignature=JSON.stringify([d.sourceMode,d.title,d.presentation,d.eligibleComments,d.winners,d.revealStartedAt]);const controlOnly=Boolean(data&&sceneSignature===nextSceneSignature);if(controlOnly){reuseDrawTimeline(data,d);stage.data=d;data=d;markTransitionApplied(d)}else{window.__themeFrozen=true;if(d.presentation?.theme)window.LuckyTheme?.commit(d.presentation?.theme||'deepsea',d.presentation?.animation);const previousPresentation=data?.presentation||{},nextPresentation=d.presentation||{};
const reuseScene=Boolean(data&&previousPresentation.theme===nextPresentation.theme&&previousPresentation.animation===nextPresentation.animation);
const prepareStarted=performance.now();
stage.preloadReady=stage.setData(d,{deferPresentation:!reuseScene});
if(reuseScene){
 data=d;
 stage.preloadReady.catch(error=>console.warn('Stage background preparation failed',error));
}else{
 await stage.preloadReady;
 data=d;
}
stage.preloadReady.then(()=>{if(window.luckyLivePerformance)window.luckyLivePerformance.lastPrepareMs=Math.round(performance.now()-prepareStarted);}).catch(()=>{});
markTransitionApplied(d);sceneSignature=nextSceneSignature;}lastSignature=signature}document.title=(d.title||'欧皇出没')+' · 现场大屏';if(d.status==='drawn'&&start===null)start=params.get('replay')==='1'?Date.now():Date.parse(d.revealStartedAt)||Date.now();document.querySelector('#error').textContent=d.endedAt?'活动已结束 · 名单、结果和回放已保留':'';if(d.endedAt&&recording)void recording.ready.then(()=>recording.close())}catch(e){document.querySelector('#error').textContent='大屏连接失败：'+e.message}finally{busy=false;if(pendingLoad){pendingLoad=false;void load()}}}
const liveFrameStats = { count: 0, worstMs: 0, slowFrames: 0, transitions: [] };
let transition=null,lastFrameAt=0;
function markTransitionApplied(d){if(!transition||transition.appliedAt)return;const changed=transition.operation==='draw'?d.status==='drawn':Number(d.revealControl?.round)>transition.round;if(changed)transition.appliedAt=performance.now()}
function transitionFrame(){if(!transition?.appliedAt)return;const now=performance.now();liveFrameStats.transitions.push({operation:transition.operation,requestMs:Math.round((transition.responseAt||now)-transition.startedAt),applyMs:Math.round(transition.appliedAt-transition.startedAt),firstFrameMs:Math.round(now-transition.startedAt)});if(liveFrameStats.transitions.length>30)liveFrameStats.transitions.shift();transition=null;}

window.luckyLivePerformance = liveFrameStats;
function frame(){requestAnimationFrame(frame);const frameStarted=performance.now();if(lastFrameAt)liveFrameStats.worstGapMs=Math.max(liveFrameStats.worstGapMs||0,frameStarted-lastFrameAt);lastFrameAt=frameStarted;stage.ambientElapsed=frameStarted;try{if(data&&!document.hidden){const manual=data.presentation?.drawMode!=='auto',progress=revealProgress(data),elapsed=data.status==='drawn'?(manual?progress.elapsedMs:Math.max(0,Date.now()-start)):performance.now(),s=stage.render(elapsed);renderFullscreenStage(stage);transitionFrame();recording?.observe();document.querySelector('#lucky-loading')?.remove();music.update(s,data).catch(()=>{});const ended=Boolean(data.endedAt),canControl=Boolean(controlCsrf)&&!ended,next=document.querySelector('#nextDraw'),begin=document.querySelector('#startDraw');begin.hidden=!canControl||data.status==='drawn';begin.disabled=controlBusy;begin.textContent=controlBusy?'正在准备开奖…':'✦ 开始抽奖';next.hidden=!canControl||!manual||data.status!=='drawn'||progress.finished||progress.round>=data.winners.length-1;next.disabled=controlBusy||!progress.canAdvance;const end=document.querySelector('#endActivity');end.hidden=!controlCsrf||params.get('replay')==='1';end.disabled=controlBusy||ended;end.textContent=ended?'活动已结束':'结束活动';next.textContent=controlBusy?'财神正在翻名单…':progress.canAdvance?'✦ 下一位锦鲤请就位':'欧气检测中，别催财神…';document.querySelector('#controls').classList.toggle('has-action',!begin.hidden||!next.hidden)}}catch(error){console.error('Stage render failed',error);document.querySelector('#error').textContent='舞台绘制异常：'+error.message}finally{
 const duration=performance.now()-frameStarted;
 liveFrameStats.count++;
 liveFrameStats.worstMs=Math.max(liveFrameStats.worstMs,duration);
 if(duration>100){liveFrameStats.slowFrames++;console.warn('Lucky live slow frame',{durationMs:Math.round(duration),status:data?.status,width:stage.canvas.width,height:stage.canvas.height});}
}}
async function control(operation,body={}){if(controlBusy||!controlCsrf)return;controlBusy=true;if(['draw','next'].includes(operation))transition={operation,round:revealProgress(data).round,startedAt:performance.now()};try{const r=await fetch(`/api/giveaways/${id}/${operation}`,{method:'POST',headers:{'content-type':'application/json','x-csrf-token':controlCsrf},body:JSON.stringify(body)}),d=await r.json();if(!r.ok)throw Error(d.error||'操作未完成');if(transition)transition.responseAt=performance.now();await load()}catch(e){transition=null;document.querySelector('#error').textContent=e.message}finally{controlBusy=false}}
document.querySelector('#endActivity').onclick=()=>{if(confirm('结束本场活动？报名、互动和回放计时将停止，名单、结果与录像保留。'))void control('finish')};
document.querySelector('#startDraw').onclick=()=>control('draw');document.querySelector('#nextDraw').onclick=()=>control('next',{expectedRound:revealProgress(data).round});fetch('/api/csrf').then(r=>r.ok?r.json():null).then(d=>controlCsrf=d?.token||'').catch(()=>{});
const musicKey='lucky-stage-music:'+id;
const resuming=params.get('replay')!=='1';
if(resuming){
 try{music.trackPositions=JSON.parse(localStorage.getItem(musicKey)||'{}')||{}}catch{music.trackPositions={}}
}
function rememberMusic(){
 if(!resuming||!music.trackId||!Number.isFinite(music.audio.currentTime)||music.audio.readyState<1)return;
 music.trackPositions[music.trackId]=music.audio.currentTime;
 try{localStorage.setItem(musicKey,JSON.stringify(music.trackPositions))}catch{}
}
music.audio.addEventListener('playing',()=>{document.querySelector('#sound').textContent='♫ 暂停音乐'});
setInterval(()=>{if(!music.audio.paused)rememberMusic()},750);
addEventListener('visibilitychange',()=>{if(document.hidden)rememberMusic()});
addEventListener('pagehide',()=>{rememberMusic();music.stop()});
addEventListener('pageshow',event=>{if(event.persisted)void startDefaultMusic()});

let wantsDefaultMusic=true,autoMusicBusy=false,noticeAccepted=!resuming;
music.onBeforeTrackChange=rememberMusic;
async function startDefaultMusic(){if(!noticeAccepted||!wantsDefaultMusic||music.enabled||autoMusicBusy)return;autoMusicBusy=true;try{await music.enable();if(wantsDefaultMusic)document.querySelector('#sound').textContent='♫ 暂停音乐';else music.stop()}catch{document.querySelector('#sound').textContent='♫ 点击开启音乐'}finally{autoMusicBusy=false}}
function resumeDefaultMusic(event){if(event.target?.closest?.('#sound')||!wantsDefaultMusic)return;music.context?.resume().catch(()=>{});if(music.enabled&&music.audio.paused&&data)music.phase='';else void startDefaultMusic()}
addEventListener('pointerdown',resumeDefaultMusic);addEventListener('keydown',resumeDefaultMusic);void startDefaultMusic();
document.querySelector('#sound').onclick=async()=>{const b=document.querySelector('#sound');if(music.enabled){wantsDefaultMusic=false;rememberMusic();music.stop();b.textContent='♫ 继续音乐'}else try{wantsDefaultMusic=true;await music.enable();b.textContent='♫ 暂停音乐'}catch(e){document.querySelector('#error').textContent=e.message}};document.querySelector('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
const interaction=new WaitingInteraction(stage,id,token);interaction.start();addEventListener('pagehide',()=>interaction.stop());
const recording=params.get('replay')==='1'?null:attachActivityJournal({id,token,getData:()=>data,getInteraction:()=>stage.interaction,openedAt:performance.timeOrigin});
await load();
frame();setInterval(load,500);
noticeAccepted=true;void startDefaultMusic();
let surfaceResize;addEventListener('resize',()=>{clearTimeout(surfaceResize);surfaceResize=setTimeout(()=>{if(fitLiveSurface()&&data)void stage.warmDrawFrames(data).catch(error=>console.warn('Stage resize preload failed',error))},180)});
