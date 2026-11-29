(()=>{const routes={'made-in-metu':'projects.html',practice:'practice.html'};const target=routes[location.hash.slice(1)];if(target)location.replace(new URL(target,location.href).href)})();
