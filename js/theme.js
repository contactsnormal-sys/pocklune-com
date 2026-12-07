(function(){var d=document.documentElement,s=null;d.classList.add('js');
try{s=localStorage.getItem('pk-theme')}catch(e){}
d.dataset.theme=s||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
var ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),an=/Android/i.test(ua);
d.dataset.platform=ios?'ios':an?'android':'desktop';
})();
