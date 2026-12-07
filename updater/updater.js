/* Lander Workflow online update notice - CEP 12 / ES5 compatible.
 * Checks the public GitHub manifest and shows a notice. It never overwrites
 * the active extension. Installation is a later, separately verified step.
 */
(function (window, document) {
  "use strict";
  var CURRENT = "1.6.0";
  var MANIFEST = "https://raw.githubusercontent.com/lander-workflow20/lander-workflow-updates/main/latest.json";
  var RELEASES = "https://github.com/lander-workflow20/lander-workflow-updates/releases/latest";
  function newer(a,b){
    function v(x){return String(x||"0").replace(/^v/i,"").split(".").map(function(n){n=parseInt(n,10);return isNaN(n)?0:n;});}
    var x=v(a),y=v(b); for(var i=0;i<3;i++){if((x[i]||0)>(y[i]||0))return true;if((x[i]||0)<(y[i]||0))return false;} return false;
  }
  function openRelease(url){
    try { if(window.cep && window.cep.util && window.cep.util.openURLInDefaultBrowser) window.cep.util.openURLInDefaultBrowser(url||RELEASES);
      else window.open(url||RELEASES,"_blank"); } catch(e) { window.open(RELEASES,"_blank"); }
  }
  function show(data){
    if(document.getElementById("lw-update-notice")) return;
    var box=document.createElement("section"); box.id="lw-update-notice";
    box.style.cssText="margin:8px 0;padding:11px;border:1px solid var(--acc,#2ecc71);border-radius:10px;background:var(--c,#0b2a1d);color:var(--t,#fff);font:12px/1.45 Arial,sans-serif";
    var title=document.createElement("div"); title.style.cssText="font-weight:700;margin-bottom:4px"; title.textContent="NEW UPDATE AVAILABLE · v"+data.latestVersion; box.appendChild(title);
    var note=document.createElement("div"); note.style.cssText="color:var(--d,#aaa);margin-bottom:9px"; note.textContent=(data.releaseNotes&&data.releaseNotes.length)?data.releaseNotes.join(" · "):"A newer version is available."; box.appendChild(note);
    var actions=document.createElement("div"); actions.style.cssText="display:flex;gap:8px";
    var go=document.createElement("button"); go.textContent="VIEW UPDATE"; go.style.cssText="flex:1;padding:8px;border:0;border-radius:6px;background:var(--acc,#2ecc71);color:var(--accon,#111);font-weight:700;cursor:pointer"; go.onclick=function(){openRelease(data.releaseUrl||RELEASES);};
    var later=document.createElement("button"); later.textContent="LATER"; later.style.cssText="padding:8px 12px;border:1px solid var(--b,#456);border-radius:6px;background:transparent;color:inherit;cursor:pointer"; later.onclick=function(){if(box.parentNode)box.parentNode.removeChild(box);};
    actions.appendChild(go);actions.appendChild(later);box.appendChild(actions);
    var app=document.getElementById("app")||document.body; app.insertBefore(box,app.firstChild);
  }
  function check(){
    var xhr=new XMLHttpRequest(); xhr.open("GET",MANIFEST+"?t="+(new Date().getTime()),true); xhr.timeout=10000;
    xhr.onreadystatechange=function(){if(xhr.readyState!==4||xhr.status<200||xhr.status>=300)return;try{var d=JSON.parse(xhr.responseText);if(!d||d.product!=="Lander Workflow"||d.extensionId!=="com.lander.workflow.main")return;if(newer(d.latestVersion,CURRENT))show(d);}catch(e){}};
    xhr.send(null);
  }
  window.LWUpdater={check:check,currentVersion:CURRENT,releaseUrl:RELEASES};
  if(document.readyState==="complete"||document.readyState==="interactive")window.setTimeout(check,1800);else document.addEventListener("DOMContentLoaded",function(){window.setTimeout(check,1800);});
}(window,document));
