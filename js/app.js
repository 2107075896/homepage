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
			function closeBoot(){if(bootClosed)return;bootClosed=true;hideBoot();}
			function armBoot(){setTimeout(closeBoot,200);}
			if(document.readyState==='complete'||document.readyState==='interactive'){armBoot();}
			else{document.addEventListener('DOMContentLoaded',armBoot);}
			window.addEventListener('load',closeBoot);
			setTimeout(closeBoot,1000);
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
			function showView(name){
				if(!VIEWS[name])name="home";
				Object.keys(VIEWS).forEach(function(k){
					document.getElementById(VIEWS[k]).hidden=(k!==name);
				});
				window.scrollTo(0,0);
			}
			function route(){
				var h=(location.hash||"").slice(1);
				var name=VIEWS[h]?h:"home";
				showView(name);
				document.querySelectorAll(".side-nav a").forEach(function(x){
					x.classList.toggle("active",x.getAttribute("data-nav")===name);
				});
			}
			window.addEventListener("hashchange",route);
			route();
			document.querySelectorAll("[data-goto]").forEach(function(el){
				el.addEventListener("click",function(){ location.hash=el.getAttribute("data-goto"); });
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
				var POSTS=[
					{d:'2026.12.10',t:'把博客接进 GitHub：用 opencode Action 在云端自动迭代',p:'试试给博客装上一套云端工作流：在 issue 里敲一句 /oc，GitHub Action 就会唤醒 opencode，帮我改代码、写文章、提 PR。这篇既是一次发布测试，也是一次记录。',tags:['建站','GitHub Actions','opencode']},
					{d:'2026.09.14',t:'从 Typecho 迁移到 Astro：一个更轻的站点',p:'Typecho 时代结束了：内容全部迁到 Astro 静态站，评论尚未迁移；旧主题 Zyang 与新项目都将开源。聊聊新主页的设计理念。',tags:['建站','Astro','Typecho']},
					{d:'2026.08.14',t:'Markdown 魔法块：34 种花式组件渲染全展示',p:'本站 Markdown 插件升级：代码块即组件。折叠菜单、标签页、按钮、时间线、定价表……零 JS 依赖（除复制按钮），一篇文章全部演示。',tags:['本站','Markdown','实用分享']},
					{d:'2026.06.30',t:'我对 AI 的思考',p:'与 AI 深度交互后的思考碎片：为什么 Skills 能决定 AI 的导向，而训练数据不能？',tags:['灵感相关']},
					{d:'2026.06.30',t:'Pi Agent Core：极简 AI Coding Agent 核心解析',p:'Pi：只有四个工具的极简 AI Coding Agent，拆开核心看看它强在哪。',tags:['实用分享']},
					{d:'2025.10.29',t:'锐捷校园网认证工具',p:'基于 Electron 的锐捷校园网自动认证工具：掉线自动重连的校园网神器。',tags:['实用分享']},
					{d:'2025.07.09',t:'一个综合树维教务系统的选课排课客户端基于 Node.js',p:'基于 Node.js 的树维教务选课排课客户端：从排课算法到 WebUI 的完整设计。',tags:['实用分享']},
					{d:'2025.04.01',t:'使用 JavaScript 手写 json-parse',p:'花了一下午加一晚上，用 JavaScript 从零手写一个 JSON.parse。',tags:['实用分享']},
					{d:'2025.02.26',t:'Archlinux 保姆级安装教程',p:'从分区到桌面环境的保姆级 Arch Linux 安装教程，实体机踩坑全记录。',tags:['实用分享']},
					{d:'2025.02.01',t:'闲来无事 · Vue3 实现贪吃蛇小游戏',p:'用 Vue3 写一个贪吃蛇小游戏：网格、难度、穿墙……玩法全自定义。',tags:['实用分享']},
					{d:'2025.01.05',t:'Zyang：一款从 0 打造的优雅 Typecho 主题',p:'Zyang：一款从 0 打造的优雅 Typecho 主题，Beta 版本正式发布。',tags:['实用分享']},
					{d:'2024.12.23',t:'全新开源个人主页 · ZYYO 主页',p:'全新开源个人主页 ZYYO 主页：PHP 后台、多主题切换、一切可配置。',tags:['实用分享','开源','主页']},
					{d:'2024.01.02',t:'第一辆自行车 · 喜德盛 AD300 拿下',p:'青春无价，全款拿下——第一辆公路车喜德盛 AD300 的提车记。',tags:['闲言碎语']},
					{d:'2023.12.15',t:'临近期末的近况',p:'雪天、停训与偷闲——期末前的一段跑步与生活近况。',tags:['闲言碎语']},
					{d:'2023.12.03',t:'新跑表 · 华为 GT Runner',p:'第一块专业跑表华为 GT Runner 的开箱与上手体验。',tags:['闲言碎语']},
					{d:'2023.11.20',t:'从今天开始励志当一个高级前端工程师',p:'一个简单的目标：从今天开始，励志当一个高级前端工程师。',tags:['闲言碎语']},
					{d:'2023.11.06',t:'ZYYO 一款个人类型 Typecho 主题',p:'ZYYO 主题：一款免费的三栏 Typecho 主题，整包仅 0.4MB，极速响应。',tags:['记录点滴','开源','Typecho']},
					{d:'2023.09.02',t:'进大学第一天小记',p:'站票进大学：开学第一天的火车、网约车，和终于到达的西亚斯。',tags:['记录点滴']},
					{d:'2023.08.20',t:'实践 · 动手制作麦芽糖',p:'糯米和小麦，几道工序——复刻小时候街边卖的麦芽糖。',tags:['记录点滴','实践','制作']},
					{d:'2023.08.10',t:'零刻 EQ12 mini 主机当做网站服务器',p:'卖掉手表、组装迷你主机：把网站服务器搬回家的一整套折腾。',tags:['实用分享','主机','组装']},
					{d:'2023.08.05',t:'圆梦郑州西亚斯',p:'被郑州西亚斯录取了——从档案投出到查到专业的那几天。',tags:['记录点滴']},
					{d:'2023.07.27',t:'开始尝试自己开发主题',p:'看到大佬自己开发的主题，决定边学边做——高中生主题开发之路的开始。',tags:['记录点滴','Typecho','主题']},
					{d:'2023.07.22',t:'关于我阿里云对象存储被盗刷',p:'深夜打游戏突然被扣费：阿里云 OSS 被盗刷 180 元的经历与复盘。',tags:['实用分享','阿里云']},
					{d:'2023.07.20',t:'关于更换网站环境遇到的问题',p:'换域名、备案、搬家——网站环境迁移过程中踩过的那些坑。',tags:['实用分享','网站','阿里云']},
					{d:'2023.07.18',t:'第一次旅游 · 西安',p:'高考后的第一次旅行：62.5 元的火车票，从彭雪枫纪念馆到西安。',tags:['记录点滴','旅行','西安']},
					{d:'2023.07.03',t:'毕业季 · 我潦草的三年收场了',p:'高考完的深夜，写给潦草收场的三年——一篇迟来的毕业总结。',tags:['灵感相关','高中','毕业']},
					{d:'2023.03.11',t:'快高考了，关于最近的状态',p:'高考前的深夜碎碎念：理想、成绩单，和剩下不到 90 天的时间。',tags:['灵感相关','高中','高考']},
					{d:'2022.06.20',t:'摔了一跤，差点死了',p:'晚自习后的一场意外摔倒，和差点没了的六月十九号晚上。',tags:['记录点滴','事故','摔跤']}
				];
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
				function open(album){
					var name=album.querySelector('.album-name');
					imgs=[...album.querySelectorAll('.polaroid img')].map(function(x){return {src:x.src,name:name?name.textContent:''};});
					// 预加载本组全部图片，避免切到未缓存图时短暂空白
					imgs.forEach(function(x){var p=new Image();p.src=x.src;});
					show(0);
					lb.hidden=false;lb.setAttribute('aria-hidden','false');
					document.body.style.overflow='hidden';
				}
				function closeBox(){lb.hidden=true;lb.setAttribute('aria-hidden','true');document.body.style.overflow='';}
				document.querySelectorAll('.album').forEach(function(a){
					a.addEventListener('click',function(e){e.preventDefault();open(a);});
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
		})();
