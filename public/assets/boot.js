document.documentElement.classList.add('js');
/* the page you land on picks its own transition wipe */
(function(){var m=location.pathname.match(/^\/(calamamba|masterworks|city93)\/?$/);if(m)document.documentElement.setAttribute('data-go',m[1]);})();
