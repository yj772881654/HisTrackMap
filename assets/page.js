'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
let chinese = false;
const t = (en, zh) => chinese ? zh : en;
const label = (el, value) => {
  el.setAttribute('aria-label',value);
  el.title = value;
};
const press = (selector,selected) => all(selector).forEach((button,i) => {
  button.setAttribute('aria-pressed', String(i===selected));
});
const menu = $('#menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded', String(open));
  $('#navigation').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!$('#navigation').classList.contains('open'));
document.addEventListener('click', e => {
  if(!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#navigation').classList.contains('open')){
    toggleMenu(false);
    menu.focus();
  }
});
const navLinks=all('nav a');
const sections=navLinks.map(link=>$(link.hash));
function updateNav(){
  const offset=$('.top').offsetHeight+window.innerHeight*.18;
  const section=sections.filter(s=>s.getBoundingClientRect().top<=offset).pop();
  navLinks.forEach((a,i)=>{
    if(section===sections[i]) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);

// Scene stills are context images. Only the track history advances in the first two clips.
const demos=[
  [
    {file:'track-0637',still:'rain',frame:1,
      title:['Rain · 0637','雨天 · 0637'],
      note:['Watch the parallel lane dividers as the blue viewing window moves along the road. Each color follows a single track. Older observations fade as the vehicle moves forward.',
        '蓝框表示当前感知范围。随着车辆前进，观察几条平行的车道分隔线。每种颜色对应一条独立轨迹，较早的观测逐渐淡出。']},
    {file:'track-1069',still:'night',frame:2,
      title:['Night · 1069','夜间 · 1069'],
      note:['Follow the curved boundaries through the junction at night. Colors identify individual tracks in the replay. The camera and map stills show the scene near the start of the sequence.',
        '在夜间路口，沿着弯曲的道路边界观察跟踪过程。动画用不同颜色区分各条轨迹，相机与地图静帧展示的是序列开始时的场景。']}
  ],
  [
    {file:'reconstruct-1',title:['Roadside junction','支路交汇'],
      note:['The first half follows six camera views through the history maps to the merged road geometry. The second half overlays the predicted boundaries and dividers on the annotations.',
        '前半段展示六路相机画面、历史地图和多帧融合后的道路形状。后半段把预测的道路边界和车道分隔线与真实标注叠加，方便观察偏差。']},
    {file:'reconstruct-2',title:['Intersection','交叉路口'],
      note:['Watch how repeated observations of the crossing merge into one shape. In the second half, compare its predicted edges with the annotated crossing in light blue.',
        '关注路口的人行横道。前半段展示多帧观测如何合并为一个全局形状，后半段可以将预测的边缘与浅蓝色标注进行比较。']}
  ],
  [
    {file:'compare-1',title:['Roadside junction','支路交汇'],
      note:['Compare MapTRv2, MapTracker and HisTrackMap from left to right. Follow the short turns off the main road from a single frame to the final merged map.',
        '从左至右依次为 MapTRv2、MapTracker 和 HisTrackMap。观察主路旁的短转弯，比较各方法从单帧预测到全局融合后的边界形状。']},
    {file:'compare-2',title:['Intersection','交叉路口'],
      note:['Compare the crossing edges and long dividers across MapTRv2, MapTracker and HisTrackMap. The middle row shows accumulated observations. The bottom row shows merged maps despite the repeated label in this clip.',
        '对比 MapTRv2、MapTracker 和 HisTrackMap 的人行横道边缘和长车道分隔线。原视频后两行的标签重复，中间一行是多帧观测的直接叠加，最后一行是融合后的全局地图。']}
  ],[
    {map:'0521',title:['Scene 0521','场景 0521'],
      note:['Drag the slider to compare the annotated map on the left with the merged prediction on the right. Look at the ends of the parallel red dividers near the blue crossings.',
        '拖动滑块，比较左侧的真实标注与右侧的融合预测。观察红色平行车道分隔线在蓝色人行横道附近的端点。']},
    {map:'0795',title:['Scene 0795','场景 0795'],
      note:['Drag the slider across the junction. The green lines show road boundaries, the red lines show dividers and the blue areas mark crossings. Expand the figure to see the overlay.',
        '拖动滑块查看路口。绿色为道路边界，红色为车道分隔线，蓝色为人行横道。点击放大按钮查看两者的叠加图。']}
  ]
];
const player=$('#player'), video=$('video'), seek=$('.controls input');
const playback=$('#playback'), full=$('#full');
let mode=0, scene=0, inView=false, userPaused=false;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function updatePlay(){
  label(playback,video.paused?t('Play','播放'):t('Pause','暂停'));
  playback.querySelector('use').setAttribute('href',video.paused?'#play':'#pause');
}
function tryPlay(){
  video.play().catch(updatePlay);
}
function playInView(){
  if(!inView || document.hidden || $('#lightbox').open || $('#visual').hidden) video.pause();
  else if(!userPaused && !reduced.matches) tryPlay();
}
function togglePlayback(){
  userPaused=!video.paused;
  if(userPaused) video.pause();
  else tryPlay();
}
const format=seconds=>'0:'+String(Math.floor(seconds||0)).padStart(2,'0');
function updateTime(){
  const duration=Number.isFinite(video.duration)?video.duration:0;
  const progress=duration?video.currentTime/duration:0;
  seek.value=Math.round(progress*1000);
  seek.style.setProperty('--time',(progress*100)+'%');
  $('output').textContent=format(video.currentTime)+' / '+format(duration);
  seek.setAttribute('aria-valuetext',$('output').textContent);
}
function renderDemo(loadClip){
  const clip=demos[mode][scene];
  press('#demo-types button',mode);
  press('#scenes button',scene);
  all('#scenes button').forEach((b,i)=>b.textContent=t(...demos[mode][i].title));
  $('.dataset').textContent=mode===1 || mode===2?t('Original demo','早期演示'):'nuScenes';
  $('#demo-note').textContent=t(...clip.note);
  $('#compare-map').hidden=!clip.map;
  $('#visual').hidden=!!clip.map;
  if(clip.map){
    video.pause();
    all('#compare-map img').forEach(img=>img.src='assets/figures/'+clip.map+'.png');
    $('.map-head img').alt=t(...clip.title)+t(' · Annotation, prediction and overlay',' · 标注、预测与叠加图');
    if(loadClip){
      $('.wipe input').value=50;
      $('.wipe').style.setProperty('--cut','50%');
    }
    return;
  }
  $('#visual').classList.toggle('single',!clip.still);
  $('.still').hidden=!clip.still;
  if(clip.still){
    const stillTitle=t('Camera views and map','相机视角与地图')+' · '+t('Frame ','第 ')+clip.frame+t('',' 帧');
    $('.badge').textContent=stillTitle;
    all('.still img').forEach(img=>{
      img.src='assets/figures/'+clip.still+'.png';
      img.alt=stillTitle;
    });
  }
  video.setAttribute('aria-label',all('#demo-types button')[mode].textContent+' · '+t(...clip.title));
  if(loadClip){
    video.poster='assets/media/'+clip.file+'.jpg';
    video.src='assets/media/'+clip.file+'.mp4';
    playInView();
  }
  updatePlay();
  updateFull();
}
all('#demo-types button').forEach((b,i)=>b.onclick=()=>{
  if(mode===i) return;
  if(!mode || !i || mode===3 || i===3) scene=0;
  mode=i;
  renderDemo(true);
});
all('#scenes button').forEach((b,i)=>b.onclick=()=>{
  if(scene===i) return;
  scene=i;
  renderDemo(true);
});
video.onplay=video.onpause=updatePlay;
video.ontimeupdate=video.onloadedmetadata=updateTime;
video.onclick=playback.onclick=togglePlayback;
$('.wipe input').oninput=e=>$('.wipe').style.setProperty('--cut',e.target.value+'%');
seek.oninput=()=>{
  if(Number.isFinite(video.duration)) video.currentTime=video.duration*seek.value/1000;
  updateTime();
};
function updateFull(){
  label(full,document.fullscreenElement?t('Exit fullscreen','退出全屏'):t('Fullscreen','全屏'));
}
full.onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen();
  else if(player.requestFullscreen && document.fullscreenEnabled) await player.requestFullscreen();
  else if(video.webkitEnterFullscreen) video.webkitEnterFullscreen();
};
if(!document.fullscreenEnabled && !video.webkitEnterFullscreen) full.hidden=true;
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('visibilitychange',playInView);
new IntersectionObserver(([entry])=>{
  inView=entry.intersectionRatio>=.28;
  playInView();
},{threshold:[0,.28]}).observe(player);

// Method panels link each explanation to the corresponding research visualization.
const captions=[
  ['The decoder passes each active track and its updated map to the next frame.','解码器将活跃轨迹及其更新后的历史地图传递至下一帧。'],
  ['The same map elements retain their identities in two different local views.','在两个不同的局部视野中，同一地图元素保持相同的身份。'],
  ['Scene 0139 · Track 13. The bottom row shows how much weight the filter assigns to each new observation.','场景 0139 · 轨迹 13。最后一行展示滤波器为新观测分配的权重。'],
  ['Camera inputs, bird’s-eye history, projected history and predictions, from left to right.','从左到右依次为相机输入、鸟瞰历史地图、相机视角下的历史投影和预测结果。']
];
let step=0, expanded=true;
const steps=all('.step button');
function renderMethod(){
  steps.forEach((b,i)=>{
    const current=i===step && expanded;
    b.setAttribute('aria-expanded',String(current));
    b.querySelector('use').setAttribute('href', current?'#minus':'#plus');
    document.getElementById(b.getAttribute('aria-controls')).hidden=!current;
  });
  const img=$('.method-figure img');
  img.src='assets/figures/'+steps[step].dataset.figure;
  img.alt=steps[step].textContent;
  $('.method-figure figcaption').textContent=t(...captions[step]);
}
steps.forEach((b,i)=>b.onclick=()=>{
  expanded=step!==i || !expanded;
  step=i;
  renderMethod();
  if(matchMedia('(max-width:760px)').matches){
    const y=b.getBoundingClientRect().top;
    if(y<$('.top').offsetHeight || $('.method-figure').getBoundingClientRect().top>innerHeight*.82)
      b.scrollIntoView({block:'start'});
  }
});

// Scores from the revised validation tables I, II and III, ordered by the column headers below.
const scores=[
  [
    [24,['MapTracker',71.9,63.4,65.9],['HisTrackMap',74.1,64.9,68.2]],
    [24,['MapTracker',75.6,63.1,60.9],['HisTrackMap',76.8,66.6,62.1]]
  ],[
    [72,['MapTracker',75.3,67.8,69.4],['HisTrackMap',76.8,68.8,72.2]],
    [35,['MapTracker',76.8,68.3,63.7],['HisTrackMap',77.9,69.8,65.3]]
  ],[
    [null,['GlobalMapNet',34.8,20.1,17.6,39.4],['StreamMapNet',32.9,18.8,13.9,36.9],['MapTracker',40.3,32.5,25.5,50.8],['HisTrackMap',41.8,33.4,26.0,51.9]],
    [null,['GlobalMapNet',60.3,45.9,35.6,53.5],['StreamMapNet',60.4,47.1,31.7,53.3],['MapTracker',70.3,61.3,42.8,59.7],['HisTrackMap',71.6,62.9,43.1,61.2]]
  ]
];
const protocols=[
  ['After 24 epochs, HisTrackMap improves G-mAP over MapTracker by 2.3 points on nuScenes and 1.2 points on Argoverse 2.',
   '训练 24 轮后，HisTrackMap 的 G-mAP 相比 MapTracker 在 nuScenes 和 Argoverse 2 上分别提高了 2.3 和 1.2 个点。'],
  ['With longer training, HisTrackMap reaches 72.2 G-mAP on nuScenes and 65.3 on Argoverse 2.',
   '延长训练后，HisTrackMap 在 nuScenes 和 Argoverse 2 上的 G-mAP 分别达到 72.2 和 65.3。'],
  ['Training and validation cover different geographic areas. HisTrackMap improves G-mAP over MapTracker by 1.1 points on nuScenes and 1.5 on Argoverse 2.',
   '训练集和验证集覆盖不同地理区域。相比 MapTracker，HisTrackMap 的 G-mAP 在 nuScenes 和 Argoverse 2 上分别提高了 1.1 和 1.5 个点。']
];
let protocol=0;
function renderResults(){
  press('#protocol button',protocol);
  $('#protocol-text').textContent=t(...protocols[protocol]);
  const columns=[t('Method','方法'),'mAP','C-mAP',...(protocol===2?['GAP']:[]),'G-mAP'];
  $('.tables').innerHTML=scores[protocol].map(([epochs,...rows],i)=>`
    <div class="table-wrap"><table>
      <caption>${i===0?'nuScenes':'Argoverse 2'}<span>${epochs?epochs+t(' epochs',' 轮'):t('Non-overlapping','地理无重叠')}</span></caption>
      <thead><tr>${columns.map(title=>`<th scope="col">${title}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name,...values])=>`<tr><th scope="row">${name}</th>${values.map(n=>`<td>${n.toFixed(1)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`).join('');
}
all('#protocol button').forEach((b,i)=>b.onclick=()=>{protocol=i;renderResults()});

const dialog=$('#lightbox'), area=$('.zoom-area');
function setMagnification(large){
  area.classList.toggle('large',large);
  label($('#scale'),large?t('Zoom out','缩小'):t('Zoom in','放大'));
  $('#scale use').setAttribute('href',large?'#minus':'#plus');
}
all('.zoom').forEach(btn=>btn.onclick=()=>{
  const img=btn.querySelector('img');
  $('.tools span').textContent=img.alt;
  $('.zoom-area img').alt=img.alt;
  $('.zoom-area img').src=img.src;
  setMagnification(false);
  dialog.showModal();
  video.pause();
});
dialog.onclick=e=>{
  if(e.target===dialog) dialog.close();
};
$('#dismiss').onclick=()=>dialog.close();
dialog.onclose=playInView;
$('#scale').onclick=$('.zoom-area img').onclick=()=>{
  setMagnification(!area.classList.contains('large'));
};

const translations=[
  ['[data-zh]','textContent','zh'],
  ['[data-label-zh]','aria-label','labelZh'],
  ['[data-alt-zh]','alt','altZh']
].flatMap(([selector,property,key])=>all(selector).map(el=>{
  const original=property==='textContent'?el.textContent:el.getAttribute(property);
  return ()=>{
    const value=t(original,el.dataset[key]);
    if(property==='textContent') el.textContent=value;
    else el.setAttribute(property,value);
  };
}));
const originalTitle=document.title;
function language(initial=false){
  document.documentElement.lang=t('en','zh-CN');
  document.title=t(originalTitle,'HisTrackMap — 基于显式历史跟踪的全局矢量化高精地图构建');
  $('#language span').textContent=t('中文','English');
  $('#language span').lang=t('zh-CN','en');
  translations.forEach(apply=>apply());
  renderDemo(initial);
  renderMethod();
  renderResults();
  updateNav();
}
$('#language').onclick=()=>{
  const active=sections.find(s=>s.getBoundingClientRect().top<=$('.top').offsetHeight+1 && s.getBoundingClientRect().bottom>$('.top').offsetHeight);
  const top=active?.getBoundingClientRect().top;
  chinese=!chinese;
  language();
  if(active) window.scrollBy({top:active.getBoundingClientRect().top-top,behavior:'instant'});
};
language(true);
