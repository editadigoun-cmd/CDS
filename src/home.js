document.getElementById('y').textContent=new Date().getFullYear();
var b=document.querySelector('.menu'),n=document.getElementById('nav');b.onclick=function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)};n.onclick=function(e){if(e.target.tagName=='A'){n.classList.remove('open')}};
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');e.target.querySelectorAll&&e.target.querySelectorAll('.ico').forEach(function(i){i.classList.add('in')});io.unobserve(e.target)}})},{threshold:.18});
document.querySelectorAll('.rv,.tl,.ico').forEach(function(el){io.observe(el)});
var w=['activité','marque','entreprise','projet'],i=0,r=document.getElementById('rot');
if(r&&!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(function(){r.classList.add('out');setTimeout(function(){i=(i+1)%w.length;r.textContent=w[i];r.classList.remove('out')},350)},2600);
