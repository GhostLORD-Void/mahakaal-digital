(() => {
"use strict";
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const menuBtn=document.getElementById("menuBtn"),nav=document.getElementById("nav"),year=document.getElementById("year");
if(year) year.textContent=new Date().getFullYear();
if(menuBtn&&nav){
 menuBtn.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuBtn.setAttribute("aria-expanded",String(open));menuBtn.textContent=open?"CLOSE":"MENU"});
 nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");menuBtn.textContent="MENU"}));
}
if(reduceMotion) return;
if(window.AOS){ document.body.classList.add("aos-ready"); AOS.init({once:true,duration:850,easing:"ease-out-cubic",offset:90,disable:()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches}); }
let lenis=null;
if(window.Lenis&&window.gsap&&window.ScrollTrigger){
 lenis=new Lenis({duration:1.05,smoothWheel:true,anchors:true,wheelMultiplier:.9,touchMultiplier:1.1});
 lenis.on("scroll",ScrollTrigger.update);
 gsap.ticker.add(time=>lenis.raf(time*1000));
 gsap.ticker.lagSmoothing(0);
}
if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 const stage=document.querySelector(".process-stage"),steps=gsap.utils.toArray(".process-stage .step");
 if(stage&&steps.length&&window.matchMedia("(min-width: 761px)").matches){
  const timeline=gsap.timeline({defaults:{ease:"power2.out"},scrollTrigger:{trigger:stage,start:"top top+=70",end:"+=1500",pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true}});
  timeline.fromTo(steps,{autoAlpha:.24,y:34,scale:.97},{autoAlpha:1,y:0,scale:1,duration:1,stagger:.75},0);
  timeline.eventCallback("onUpdate",()=>{const active=Math.min(steps.length-1,Math.floor(timeline.progress()*steps.length));steps.forEach((step,i)=>step.classList.toggle("is-active",i===active))});
 }
}
const startVanta=()=>{
 const hero=document.getElementById("hero-vanta");
 if(!hero||!window.VANTA?.DOTS||!window.THREE||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 if(navigator.connection?.saveData)return;
 try{window.mahakaalVanta=VANTA.DOTS({el:hero,THREE:window.THREE,color:0xc8782b,color2:0x3b1b0c,backgroundColor:0x0b0b0a,size:3.2,spacing:28,showLines:false,mouseControls:true,touchControls:false,gyroControls:false,minHeight:320,minWidth:320})}catch(error){}
};
if("requestIdleCallback"in window)requestIdleCallback(startVanta,{timeout:2200});else setTimeout(startVanta,900);
window.addEventListener("pagehide",()=>{window.mahakaalVanta?.destroy?.();lenis?.destroy?.()},{once:true});
})();