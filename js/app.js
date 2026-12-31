		(function(){
			var root=document.documentElement;
			var bootEl=document.getElementById('boot');
			function hideBoot(){
				if(!bootEl)return;
				bootEl.classList.add('done');
				bootEl.getAnimations().forEach(function(a){a.cancel();});
				bootEl.querySelectorAll('*').forEach(function(e){e.getAnimations().forEach(function(a){a.cancel();});});
				bootEl.style.setProperty('opacity','0','important');
				bootEl.style.setProperty('visibility','hidden','important');
			}
			var bootClosed=false;
			var bootStart=Date.now();
			// 首屏动画至少停留 900ms（否则只是一帧闪白），最多 2600ms 兜底
			function closeBoot(){
				if(bootClosed)return;
				bootClosed=true;
				var wait=Math.max(0,900-(Date.now()-bootStart));
				setTimeout(hideBoot,wait);
			}
			document.addEventListener('content-ready',closeBoot);
			if(document.readyState==='complete'){closeBoot();}
			else{window.addEventListener('load',closeBoot);document.addEventListener('DOMContentLoaded',closeBoot);}
			setTimeout(closeBoot,2600);
			var saved=localStorage.getItem("zgm-theme");
			if(saved){root.dataset.theme=saved;}
			document.getElementById("themeToggle").addEventListener("click",function(){
				var next=root.dataset.theme==="light"?"dark":"light";
				if(next==="dark"){delete root.dataset.theme;}else{root.dataset.theme="light";}
				localStorage.setItem("zgm-theme",next);
			});

			// 辉光管时钟（Nixie Tube）
			var clock=document.getElementById("clock");
			function pad(n){return n<10?"0"+n:""+n;}
			function tubeHTML(ch){return '<div class="tube"><span class="tube-digit">'+ch+'</span></div>';}
			function tubeColon(){return '<div class="tube-colon"><i></i><i></i></div>';}
			function tick(){
				var d=new Date();
				var t=pad(d.getHours())+pad(d.getMinutes())+pad(d.getSeconds());
				var html='';
				t.split('').forEach(function(ch,i){
					if(i===2||i===4){html+=tubeColon();}
					html+=tubeHTML(ch);
				});
				clock.innerHTML=html;
			}
			tick();setInterval(tick,1000);

			// About 页复用首页签名矢量
			// 签名矢量复用：把 hero 签名克隆到所有署名占位（开机动画 / About / 页脚 / 简介内联）
			(function(){
				var heroSig=document.querySelector(".hero-sig");
				function cloneSig(target){
					if(!heroSig||!target)return;
					target.innerHTML="";
					heroSig.querySelectorAll(".sig-char").forEach(function(c){target.appendChild(c.cloneNode(true));});
				}
				cloneSig(document.getElementById("aboutSig"));
				document.querySelectorAll(".sig-fill").forEach(function(t){cloneSig(t);});
			})();

			// 首页签名首屏逐字浮现，播完即撤，避免切导航重播
			(function(){
				var heroSig=document.querySelector(".hero-sig");
				if(!heroSig)return;
				var chars=heroSig.querySelectorAll(".sig-char");
				function arm(){
					heroSig.classList.add("reveal");
					var done=0;
					chars.forEach(function(c){
						c.addEventListener("animationend",function(){
							done++;
							if(done>=chars.length)heroSig.classList.remove("reveal");
						});
					});
				}
				if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",arm);}
				else{arm();}
			})();

			// 视图路由：首页卡片墙 / Blog / Photos / Notes / Links / About
			var VIEWS={home:"view-home",blog:"view-blog",photos:"view-photos",notes:"view-notes",links:"view-links",about:"view-about",music:"view-music"};
			// 立即归顶：临时关掉 html 的平滑滚动，避免切页时出现一段滚动动画
			function jumpTop(){
				var de=document.documentElement;
				var prev=de.style.scrollBehavior;
				de.style.scrollBehavior="auto";
				window.scrollTo(0,0);
				de.style.scrollBehavior=prev;
			}
			function showView(name){
				if(!VIEWS[name])name="home";
				Object.keys(VIEWS).forEach(function(k){
					document.getElementById(VIEWS[k]).hidden=(k!==name);
				});
				jumpTop();
			}
			function route(){
				var h=(location.hash||"").slice(1);
				var name=VIEWS[h]?h:"home";
				showView(name);
				document.body.classList.toggle("is-home",name==="home");
				document.documentElement.classList.toggle("photos-mode",name==="photos");
				document.querySelectorAll("[data-nav]").forEach(function(x){
					x.classList.toggle("active",x.getAttribute("data-nav")===name);
				});
				// 浏览器原生的 hash 锚点滚动会在 hashchange 之后才执行，
				// 这里补一次归顶，保证每次切页都从顶部开始
				requestAnimationFrame(jumpTop);
				setTimeout(jumpTop,60);
			}
			window.addEventListener("hashchange",route);
			route();
			document.querySelectorAll("[data-goto]").forEach(function(el){
				el.addEventListener("click",function(e){ e.preventDefault(); location.hash=el.getAttribute("data-goto"); });
			});

			// 卡片拖拽重排：交换两张卡片所在网格格
			var board=document.querySelector(".board");
			var POS_RE=/^t-(hero|clock|pixel|photos|profile|earth|terminal|blog|notes|quote|music|reading|info)$/;
			function posOf(t){var m=[...t.classList].find(function(c){return POS_RE.test(c);});return m;}
			var dragging=null;
			board.querySelectorAll(".tile").forEach(function(t){
				t.setAttribute("draggable","true");
				t.addEventListener("dragstart",function(){
					dragging=t;
					setTimeout(function(){t.classList.add("dragging");},0);
				});
				t.addEventListener("dragend",function(){
					dragging=null;t.classList.remove("dragging");
				});
				t.addEventListener("dragover",function(e){e.preventDefault();});
				t.addEventListener("drop",function(e){
					e.preventDefault();
					if(!dragging||dragging===t)return;
					var pa=posOf(dragging),pb=posOf(t);
					if(!pa||!pb)return;
					dragging.classList.remove(pa);t.classList.remove(pb);
					dragging.classList.add(pb);t.classList.add(pa);
				});
			});

			// Blog 列表：前端分页 + 搜索过滤（每页 8 篇）
			(function(){
				var list=document.getElementById('postList');
				if(!list)return;
				var POSTS=window.__POSTS||[];
				var PER=8,page=1,kw='';
				var prev=document.getElementById('blogPrev');
				var next=document.getElementById('blogNext');
				var info=document.querySelector('.pager-info');
				var search=document.getElementById('blogSearch');
				function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
				function filtered(){
					if(!kw)return POSTS.slice();
					var k=kw.toLowerCase();
					return POSTS.filter(function(a){return (a.t+' '+a.p+' '+a.tags.join(' ')).toLowerCase().indexOf(k)>=0;});
				}
				function render(){
					var arr=filtered();
					var pages=Math.max(1,Math.ceil(arr.length/PER));
					if(page>pages)page=pages;
					var start=(page-1)*PER,slice=arr.slice(start,start+PER);
					list.innerHTML=slice.map(function(a){
						var tags=a.tags.map(function(g){return '<span>'+esc(g)+'</span>';}).join('');
						return '<article class="post"><div class="post-meta"><span>'+esc(a.d)+'</span></div><h3>'+esc(a.t)+'</h3><p>'+esc(a.p)+'</p><div class="post-tags">'+tags+'</div></article>';
					}).join('')||'<p style="color:var(--text-3);font-size:14px;">没有匹配的文章。</p>';
					if(prev)prev.disabled=page<=1;
					if(next)next.disabled=page>=pages;
					if(info)info.textContent=arr.length?('Page '+page+' / '+pages):'';
				}
				document.addEventListener('content-ready',function(){POSTS=window.__POSTS||[];page=1;render();});
				if(prev)prev.addEventListener('click',function(){if(page>1){page--;render();}});
				if(next)next.addEventListener('click',function(){var pages=Math.max(1,Math.ceil(filtered().length/PER));if(page<pages){page++;render();}});
				if(search)search.addEventListener('input',function(){kw=search.value.trim();page=1;render();});
				render();
			})();

			// 音乐播放器：网易云歌单（Meting 代理），首页小卡与音乐单页共用
			(function(){
				var PL_ID=5269873216;
				var api='https://api.qijieya.cn/meting/?server=netease&type=playlist&id='+PL_ID;
				var $=function(id){return document.getElementById(id);};
				var home={cover:$('musicCover'),title:$('musicTitle'),artist:$('musicArtist'),play:$('musicPlay'),next:$('musicNext'),bar:$('musicBar')};
				var pg={cover:$('mCover'),title:$('mTitle'),artist:$('mArtist'),play:$('mPlay'),next:$('mNext'),prev:$('mPrev'),bar:$('mBar'),cur:$('mCur'),dur:$('mDur'),list:$('mList')};
				if(!home.play&&!pg.play)return;
				var pl=[],cur=0,playing=false;
				var audio=new Audio();
				var PLAY_SVG='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
				var PAUSE_SVG='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
				function esc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
				function fmt(t){if(!isFinite(t)||t==null)return '0:00';var m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+(s<10?'0':'')+s;}
				function syncIcon(){[home.play,pg.play].forEach(function(b){if(b)b.innerHTML=playing?PAUSE_SVG:PLAY_SVG;});}
				function markActive(){if(!pg.list)return;Array.prototype.forEach.call(pg.list.children,function(el,i){el.classList.toggle('active',i===cur);});}
				function render(i){
					var s=pl[i];if(!s)return;
					[home.cover,pg.cover].forEach(function(c){if(c)c.src=s.pic;});
					[home.title,pg.title].forEach(function(t){if(t)t.textContent=s.name;});
					[home.artist,pg.artist].forEach(function(a){if(a)a.textContent=s.artist;});
					audio.src=s.url;
					[home.bar,pg.bar].forEach(function(b){if(b)b.style.width='0%';});
					if(pg.cur)pg.cur.textContent='0:00';
					if(pg.dur)pg.dur.textContent='0:00';
					markActive();
				}
				function renderList(){
					if(!pg.list)return;
					pg.list.innerHTML='';
					pl.forEach(function(s,i){
						var d=document.createElement('div');
						d.className='m-track'+(i===cur?' active':'');
						d.innerHTML='<span class="idx">'+(i+1)+'</span><span class="t-info"><span class="t-name">'+esc(s.name)+'</span><div class="t-artist">'+esc(s.artist)+'</div></span>';
						d.addEventListener('click',function(){go(i);});
						pg.list.appendChild(d);
					});
				}
				function go(i){cur=(i+pl.length)%pl.length;render(cur);audio.play().catch(function(){});}
				function togglePlay(){if(!pl.length)return;if(playing){audio.pause();}else{audio.play().catch(function(){});}}
				if(home.play)home.play.addEventListener('click',togglePlay);
				if(pg.play)pg.play.addEventListener('click',togglePlay);
				if(home.next)home.next.addEventListener('click',function(){go(cur+1);});
				if(pg.next)pg.next.addEventListener('click',function(){go(cur+1);});
				if(pg.prev)pg.prev.addEventListener('click',function(){go(cur-1);});
				audio.addEventListener('play',function(){playing=true;document.body.classList.add('is-playing');syncIcon();});
				audio.addEventListener('pause',function(){playing=false;document.body.classList.remove('is-playing');syncIcon();});
				audio.addEventListener('ended',function(){go(cur+1);});
				audio.addEventListener('timeupdate',function(){
					var w=audio.duration?audio.currentTime/audio.duration*100:0;
					[home.bar,pg.bar].forEach(function(b){if(b)b.style.width=w+'%';});
					if(pg.cur)pg.cur.textContent=fmt(audio.currentTime);
					if(pg.dur)pg.dur.textContent=fmt(audio.duration);
				});
				fetch(api).then(function(r){return r.json();}).then(function(list){
					pl=(list||[]).filter(function(s){return s&&s.url;});
					if(pl.length){render(0);renderList();}
				}).catch(function(){});
			})();

			// 相册大图查看：点击任意相册弹出本组照片，左右切换、Esc/遮罩关闭
			(function(){
				var lb=document.getElementById('lightbox');
				if(!lb)return;
				var img=document.getElementById('lbImg'),cap=document.getElementById('lbCap');
				var prev=document.getElementById('lbPrev'),next=document.getElementById('lbNext'),close=document.getElementById('lbClose');
				var imgs=[],idx=0,lastNav=0;
				function show(i){
					if(!imgs.length)return;
					idx=(i+imgs.length)%imgs.length;
					lastNav=Date.now();
					img.style.opacity='0';
					var done=function(){img.style.opacity='1';};
					img.onload=done;
					img.src=imgs[idx].src;
					if(img.complete)done();
					cap.textContent=imgs[idx].name+' '+(idx+1)+'/'+imgs.length;
				}
				function open(album,start){
					var name=album.querySelector('.album-name');
					imgs=[...album.querySelectorAll('.polaroid img')].map(function(x){return {src:x.src,name:name?name.textContent:''};});
					// 预加载本组全部图片，避免切到未缓存图时短暂空白
					imgs.forEach(function(x){var p=new Image();p.src=x.src;});
					show(start||0);
					lb.hidden=false;lb.setAttribute('aria-hidden','false');
					document.body.style.overflow='hidden';
				}
				function closeBox(){lb.hidden=true;lb.setAttribute('aria-hidden','true');document.body.style.overflow='';}
				document.addEventListener('click',function(e){
					var a=e.target.closest&&e.target.closest('.album');
					if(!a)return;
					e.preventDefault();
					// 系列标题/底部条只是版面，点它不打开灯箱
					if(e.target.closest&&e.target.closest('.chapter,.album-head,.album-foot'))return;
					var p=e.target.closest&&e.target.closest('.polaroid');
					var i=p&&p.getAttribute('data-idx')!=null?parseInt(p.getAttribute('data-idx'),10):0;
					open(a,isNaN(i)?0:i);
				});
				close.addEventListener('click',closeBox);
				function nav(dir){return function(e){e.stopPropagation();show(idx+dir);};}
				prev.addEventListener('click',nav(-1));
				next.addEventListener('click',nav(1));
				[prev,next].forEach(function(b){b.addEventListener('touchstart',function(e){e.stopPropagation();},{passive:true});});
				// 翻页手势/点击后短暂内屏蔽遮罩关闭，避免滑动合成 click 误触退出
				lb.addEventListener('click',function(e){if(e.target===lb && Date.now()-lastNav>350)closeBox();});
				var stage=document.querySelector('.lb-stage');
				stage.addEventListener('click',function(e){e.stopPropagation();});
				stage.addEventListener('touchstart',function(e){e.stopPropagation();},{passive:true});
				// 触摸左右滑动翻页，并阻止舞台区域触摸滚动/缩放手势误触关闭
				var tx=0,ty=0;
				lb.addEventListener('touchstart',function(e){
					tx=e.touches[0].clientX;ty=e.touches[0].clientY;
				},{passive:true});
				lb.addEventListener('touchend',function(e){
					var dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
					if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)){ dx<0?show(idx+1):show(idx-1); }
				},{passive:true});
				stage.addEventListener('touchmove',function(e){e.preventDefault();},{passive:false});
				document.addEventListener('keydown',function(e){
					if(lb.hidden)return;
					if(e.key==='Escape')closeBox();
					else if(e.key==='ArrowLeft')show(idx-1);
					else if(e.key==='ArrowRight')show(idx+1);
				});
			})();

			// 系列内横向翻页：滑动后同步页码与圆点（scroll 不冒泡，用捕获阶段）
			(function(){
				function pad2(x){return (x<10?'0':'')+x;}
				function syncTrack(t){
					var w=t.clientWidth||1;
					var total=t.children.length;
					if(!total)return;
					var i=Math.max(0,Math.min(Math.round(t.scrollLeft/w),total-1));
					var album=t.closest('.album');
					if(!album)return;
					var no=album.querySelector('.p-no');
					if(no)no.innerHTML='<b>'+pad2(i+1)+'</b> / '+pad2(total);
					var dots=album.querySelectorAll('.dots b');
					for(var k=0;k<dots.length;k++)dots[k].classList.toggle('on',k===i);
				}
				document.addEventListener('scroll',function(e){
					var t=e.target;
					if(t&&t.classList&&t.classList.contains('album-track'))syncTrack(t);
				},true);
				window.addEventListener('resize',function(){
					document.querySelectorAll('.album-track').forEach(syncTrack);
				});
			})();
		})();
