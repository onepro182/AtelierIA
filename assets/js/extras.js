/* Atelier IA - ajouts : accueil, progression de lecture, quiz, PWA. Indépendant de app.js. */
(function(){
  "use strict";
  var KEY="atelierIA.extras.v1";
  var SECTIONS=[
    {route:"comprendre-ia",icon:"◎",title:"Comprendre l’IA",txt:"Les bases : définition, histoire, concepts clés.",get:function(){return window.COMPRENDRE_IA;}},
    {route:"types-ia",icon:"❖",title:"Types d’IA",txt:"Les grandes familles d’IA et leur fonctionnement.",get:function(){return window.TYPES_IA;}},
    {route:"enjeux-impacts",icon:"⚖",title:"Enjeux et impacts",txt:"Éthique, emploi, souveraineté, AI Act, Loi 09-08.",get:function(){return window.ENJEUX_IMPACTS;}},
    {route:"outils-ia",icon:"✧",title:"Outils IA",txt:"Un panorama d’outils classés par usage.",get:null},
    {route:"simulateurs",icon:"⌘",title:"Laboratoire interactif",txt:"Atelier pratique : créer un outil d’IA en santé.",get:null}
  ];
  var QUIZ=[
    {q:"Que signifie « apprentissage automatique » ?",o:["Un programmeur écrit chaque règle à la main","La machine améliore ses performances à partir de données","L’ordinateur s’éteint automatiquement","Une IA qui ne se trompe jamais"],a:1,e:"Le modèle apprend à partir d’exemples, sans que chaque règle soit codée."},
    {q:"Qu’est-ce qu’une « hallucination » d’IA ?",o:["Une réponse fausse présentée avec assurance","Un bug d’affichage","Une image générée","Une coupure de connexion"],a:0,e:"Un modèle peut inventer des faits plausibles : toute réponse importante se vérifie."},
    {q:"Un prompt est…",o:["Un virus informatique","Une instruction donnée à l’IA","Un type de processeur","Un mot de passe"],a:1,e:"Plus le prompt est précis (rôle, contexte, format), meilleur est le résultat."},
    {q:"Que faut-il éviter de saisir dans un outil d’IA en ligne ?",o:["Une question générale","Des données personnelles ou de patients identifiables","Un texte public","Une demande de résumé d’un article public"],a:1,e:"Ne partagez jamais de données personnelles ou de santé identifiantes."},
    {q:"La Loi 09-08 au Maroc concerne…",o:["La circulation routière","La protection des données personnelles (autorité : CNDP)","Le droit du travail","Les marchés publics"],a:1,e:"Elle encadre le traitement des données personnelles ; la CNDP en est l’autorité."},
    {q:"L’AI Act est…",o:["Un règlement européen sur l’IA","Une application mobile","Une loi marocaine","Un modèle de langage"],a:0,e:"C’est le règlement de l’Union européenne qui classe les usages de l’IA par niveau de risque."},
    {q:"Avant d’utiliser un contenu de santé généré par l’IA, il faut…",o:["Le publier tout de suite","Le faire vérifier par un professionnel et des sources fiables","Le traduire seulement","Le raccourcir"],a:1,e:"L’IA aide à rédiger, elle ne remplace pas la validation humaine."},
    {q:"Les simulateurs de l’Atelier IA sont…",o:["De vrais modèles d’IA","Des démonstrations pédagogiques","Des outils médicaux","Des chatbots connectés"],a:1,e:"Ce sont des démonstrations pour comprendre les mécanismes."}
  ];
  function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&typeof s==="object"){s.read=s.read||{};s.quizBest=s.quizBest||0;return s;}}catch(e){}return {read:{},quizBest:0};}
  var st=load();
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function route(){return location.hash.replace("#","")||"accueil";}
  function counts(sec){if(!sec.get)return null;var d=sec.get();var ch=(d&&d.chapters)||[];var n=0;ch.forEach(function(c){if(st.read[sec.route+":"+c.slug])n++;});return {done:n,total:ch.length};}
  function totals(){var d=0,t=0;SECTIONS.forEach(function(s){var c=counts(s);if(c){d+=c.done;t+=c.total;}});return {done:d,total:t};}

  /* ---------- Accueil ---------- */
  function enhanceHome(){
    var page=document.querySelector(".accueil-page");
    if(!page||page.dataset.x)return;
    page.dataset.x="1";
    var t=totals();var pct=t.total?Math.round(100*t.done/t.total):0;
    var cards=SECTIONS.map(function(s){var c=counts(s);var meta=c?(c.done+" / "+c.total+" articles lus"):"Explorer";
      return '<a class="xh-card" href="#'+s.route+'"><span class="xh-ico">'+s.icon+'</span><strong>'+esc(s.title)+'</strong><span class="xh-txt">'+esc(s.txt)+'</span><span class="xh-meta">'+meta+'</span></a>';}).join("");
    var html='<div class="xh-wrap">'+
      '<div class="xh-cta"><a class="btn btn-primary xh-start" href="#comprendre-ia">'+(t.done?'Continuer l’apprentissage':'Commencer')+' →</a>'+
      '<button type="button" class="btn btn-secondary xh-quizbtn" id="xhQuiz">Quiz express · 8 questions'+(st.quizBest?' (meilleur : '+st.quizBest+'/8)':'')+'</button></div>'+
      '<p class="xh-aud"><strong>Pour qui ?</strong> Pour toute personne curieuse de l’IA (grand public, étudiants) et pour les professionnels de santé : les parcours généraux sont ouverts à tous, le Laboratoire est conçu pour la santé.</p>'+
      '<div class="xh-prog"><div class="xh-prog-top"><span>Votre progression de lecture</span><b>'+t.done+' / '+t.total+' articles</b></div><div class="xh-bar"><i style="width:'+pct+'%"></i></div></div>'+
      '<div class="xh-grid">'+cards+'</div></div>';
    page.insertAdjacentHTML("beforeend",html);
    document.getElementById("xhQuiz").addEventListener("click",openQuiz);
  }

  /* ---------- Progression de lecture ---------- */
  var bar=null;
  function ensureBar(){if(bar)return bar;bar=document.createElement("div");bar.className="xr-bar";bar.innerHTML="<i></i>";document.body.appendChild(bar);return bar;}
  function activeKey(){var a=document.querySelector("#wikiNav a.active[data-nav]");if(!a)return null;var v=a.getAttribute("data-nav")||"";if(/:all$/.test(v))return null;return v;}
  function onScroll(){
    var art=document.querySelector(".ci-article");var b=ensureBar();
    if(!art){b.style.display="none";return;}
    b.style.display="block";
    var r=art.getBoundingClientRect();var vh=window.innerHeight||800;
    var p=Math.max(0,Math.min(1,(vh-r.top)/(r.height||1)));
    b.firstChild.style.width=(p*100).toFixed(1)+"%";
    var k=activeKey();
    if(k&&p>=0.9&&!st.read[k]){st.read[k]=Date.now();save();markRead();toast("Article terminé ✓");}
  }
  function toast(m){var t=document.getElementById("toast");if(!t)return;t.textContent=m;t.classList.add("show");setTimeout(function(){t.classList.remove("show");},2200);}
  function markRead(){
    var k=activeKey();var meta=document.querySelector(".ci-meta");
    if(meta&&k){var old=meta.querySelector(".xr-badge");if(old)old.remove();if(st.read[k]){var s=document.createElement("span");s.className="xr-badge";s.textContent="✓ Lu";meta.appendChild(s);}}
    document.querySelectorAll(".glossary-card[data-nav]").forEach(function(c){var v=c.getAttribute("data-nav");if(st.read[v]&&!c.querySelector(".xr-badge")){var s=document.createElement("span");s.className="xr-badge xr-card";s.textContent="✓ Lu";c.appendChild(s);}});
  }

  /* ---------- Laboratoire ---------- */
  function enhanceLab(){
    var page=document.querySelector(".sim-page");
    if(!page||page.dataset.x||route()!=="simulateurs"||!document.getElementById("lab-decouvrir"))return;
    page.dataset.x="1";
    var sum='<section class="panel xl-sum"><div class="xl-chips"><span>Durée : 4 à 5 h</span><span>Public : professionnels de santé</span><span>3 modules</span><span>Niveau débutant</span></div>'+
      '<p>Apprenez à utiliser l’IA pour créer des fiches de prévention fiables, en français et en arabe, puis à vérifier le résultat.</p>'+
      '<ol class="xl-steps"><li><a href="#decouvrir-ia"><b>1</b> Découvrir l’IA</a></li><li><a href="#creer-outil"><b>2</b> Créer un outil éducatif</a></li><li><a href="#verification-securite"><b>3</b> Vérifier et sécuriser</a></li></ol>'+
      '<a class="btn btn-primary" href="#decouvrir-ia">Commencer le module 1 →</a></section>';
    page.insertAdjacentHTML("afterbegin",sum);
    var secs=page.querySelectorAll(":scope > .panel, :scope > .section-head");
    /* Replace long intro + objectives by collapsible blocks */
    var panels=page.querySelectorAll(":scope > section.panel:not(.xl-sum)");
    var titles=["Présentation de l’atelier","Objectifs pédagogiques"];
    for(var i=0;i<panels.length&&i<2;i++){
      var p=panels[i];var d=document.createElement("details");d.className="panel xl-det";
      var sm=document.createElement("summary");sm.textContent=titles[i];d.appendChild(sm);
      while(p.firstChild){var n=p.firstChild;if(n.nodeType===1&&n.classList&&n.classList.contains("panel-head")){p.removeChild(n);continue;}d.appendChild(n);}
      p.parentNode.replaceChild(d,p);
    }
    /* hide the numbered heading for objectives (now in details) */
    page.querySelectorAll(":scope > .section-head").forEach(function(h){var t=(h.textContent||"");if(/1\. Objectifs/.test(t))h.style.display="none";});
  }

  /* ---------- Quiz ---------- */
  function openQuiz(){
    var dlg=document.getElementById("xqDlg");
    if(!dlg){dlg=document.createElement("dialog");dlg.id="xqDlg";dlg.className="modal xq";document.body.appendChild(dlg);}
    var i=0,score=0;
    function q(){
      var it=QUIZ[i];
      dlg.innerHTML='<div class="xq-top"><span>Question '+(i+1)+' / '+QUIZ.length+'</span><button type="button" class="xq-x" aria-label="Fermer">✕</button></div><div class="xq-bar"><i style="width:'+(100*i/QUIZ.length)+'%"></i></div><h3>'+esc(it.q)+'</h3><div class="xq-opts">'+it.o.map(function(o,j){return '<button type="button" class="xq-opt" data-j="'+j+'">'+esc(o)+'</button>';}).join("")+'</div><p class="xq-exp" hidden></p><div class="xq-nav"><button type="button" class="btn btn-primary" id="xqNext" hidden>'+(i<QUIZ.length-1?"Suivant →":"Voir mon score")+'</button></div>';
      dlg.querySelector(".xq-x").onclick=function(){dlg.close();};
      dlg.querySelectorAll(".xq-opt").forEach(function(b){b.onclick=function(){
        var j=+b.dataset.j;dlg.querySelectorAll(".xq-opt").forEach(function(x){x.disabled=true;});
        dlg.querySelectorAll(".xq-opt")[it.a].classList.add("ok");if(j===it.a)score++;else b.classList.add("ko");
        var e=dlg.querySelector(".xq-exp");e.textContent=it.e;e.hidden=false;var nx=document.getElementById("xqNext");nx.hidden=false;nx.focus();
        nx.onclick=function(){i++;if(i<QUIZ.length)q();else end();};};});
    }
    function end(){
      if(score>st.quizBest){st.quizBest=score;save();}
      var msg=score>=7?"Excellent !":score>=5?"Bien joué, continuez !":"Bon début : relisez « Comprendre l’IA ».";
      dlg.innerHTML='<div class="xq-top"><span>Résultat</span><button type="button" class="xq-x" aria-label="Fermer">✕</button></div><h3>'+score+' / '+QUIZ.length+'</h3><p>'+msg+'</p><div class="xq-nav"><button type="button" class="btn btn-secondary" id="xqAgain">Recommencer</button><a class="btn btn-primary" href="#comprendre-ia" id="xqGo">Lire les articles</a></div>';
      dlg.querySelector(".xq-x").onclick=function(){dlg.close();};
      document.getElementById("xqAgain").onclick=openQuiz;
      document.getElementById("xqGo").onclick=function(){dlg.close();};
      var b=document.getElementById("xhQuiz");if(b)b.textContent="Quiz express · 8 questions (meilleur : "+st.quizBest+"/8)";
    }
    q();if(!dlg.open)dlg.showModal();
  }

  /* ---------- Orchestration ---------- */
  var pend=false;
  function run(){pend=false;try{enhanceHome();enhanceLab();markRead();onScroll();}catch(e){}}
  function schedule(){if(!pend){pend=true;requestAnimationFrame(run);}}
  function init(){
    var app=document.getElementById("app");if(!app)return;
    new MutationObserver(schedule).observe(app,{childList:true,subtree:true});
    document.addEventListener("scroll",onScroll,true);window.addEventListener("resize",onScroll);
    schedule();
    if("serviceWorker" in navigator&&location.protocol==="https:"){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
