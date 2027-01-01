// Small pixel glyphs for the field notebook. Each cell is one logical pixel.
const pondIcon=(()=>{
 const color={x:'#243635',d:'#415651',w:'#fffdf1',p:'#ff8591',P:'#b74f63',g:'#71bc53',G:'#30785a',l:'#c2e868',b:'#72d7e1',B:'#2f86a0',a:'#ffda67',A:'#db8434',c:'#8b532f',y:'#fff1a3',o:'#bd7641',t:'#e3bd83',s:'#f9e6b0'};
 const data={
 lotus:[
 '........p.......','....P..pwp..P...','....pPpwwwPpp...','...PpwppwppwpP..','....PpwwwwwpP...','..GG.PpppppP.GG.','.GglgGPPPPPGglgG','Ggllgggggggggggg','GgggggggggGGGGG.','.GGgggggggggG...','...GGGGGGGG.....','bb..........bbb.','....bbbbbb......'],
 star:['.....x.....','....xyx....','....xyx....','...xywax...','.xxyaaaaxx.','xyyawaAaAAx','.xxaaAAaxx.','...xaaAx...','....xAx....','....xax....','.....x.....'],
 book:['.xxxxxx..xxxxxx.','xtsssssxxtsssssx','xswwwwwxxswwwwwx','xswwwwwxxwwaawwx','xsGgggwxxwwaawwx','xswwwwwxxwwaawwx','xsGgggwxxwwwwwwx','xswwwwwxxwwAAwwx','xswwwwwxxwwwwwwx','xtsssssxxssssssx','xGxxxxxxxxxxxxGx','xxxxxxGxxGxxxxxx','......xxxx......'],
 bag:['.....xxxxx.....','....xcaaacx....','...xxcxxxcxx...','..xoaaaaaaaox..','.xooyyaaaaAAox.','.xoaaaaaaaaAox.','.xcAAAAAAAAAcx.','xxccxxaaaxxccxx','xoxoxxaaaxxoxox','xoxAoGxxxGoAxox','xoxAxxxxxxxAxox','xoxAxyyyyaxAxox','xcxAxaaaaAxAxcx','.xxoxAAAAAxoxx.','...xxxxxxxxx...'],
 lens:['....xxxxx......','..xxbbbbbxx....','.xbbbwwwbbBx...','.xbbwwbbbbBx...','xbbwwbbbbbbBx..','xbwwbbbbbbbBx..','xbbbbbbbbbBBx..','.xbbbbbbBBBx...','.xBbbbbBBBx....','..xxBBBBBxxx...','....xxxxxxax...','..........xAx..','...........xAx.','............xAx','.............xx'],
 boot:['......xxxxxxxx.','......xtsssstx.','......xxxxxxxx.','......xoAaoocx.','......xoAaoocx.','......xoAaoocx.','.....xxooooocx.','...xxAxxoccocx.','.xxoAAoxxooocx.','xooaoooooxcocx.','xooooooooocccx.','xccccccccccccx.','xxxxxxxxxxxxxx.'],
 net:['....xxxxxx....','..xxwwwwwwxx..','.xwbwbwbwbwbx.','xwbwbwbwbwbwbx','xbwbwbwbwbwbwx','xwbwbwbwbwbwbx','.xbwbwbwbwbwx.','..xxwbwbwbxx..','....xxxxxx....','......xx......','.....xax......','....xax.......','...xAx........','..xAx.........','..xx..........'],
 hat:['.....xxxxxx.....','....xtsssstx....','...xtssyssstx...','...xtsssssstx...','..xttssssssttx..','..xGGGGGGGglGx..','.xxttttttttttxx.','xtsssssssssssstx','xottttttttttttox','.xxxxxxxxxxxxxx.'],
 replay:['...wwww....','..ww..ww...','.ww....ww..','ww......w..','ww.........','ww.....w...','.ww...www..','..ww.wwwww.','...wwww....'].map(r=>[...r].reverse().join('')),
 burst:['...w....a...w..','....w..yay.w...','...a..yaay..a..','....aayyyaa....','..aaywwwwyaa...','aayywwwwwwyyyaa','..aaywwwwyaa...','....aayyyaa....','...a..yaay..a..','..w....yay...w.','........a......'],
 check:['..........x..','.........xlx.','........xlgx.','.......xlgx..','..xx..xlgx...','.xlgxxlgx....','.xglglgx.....','..xglgx......','...xgx.......','....x........']
 };
 const icons=new Map();
 for(const [key,rows] of Object.entries(data)){
   const w=Math.max(...rows.map(r=>r.length)),h=rows.length,paths={};
   rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(color[p])paths[p]=(paths[p]||'')+'M'+x+' '+y+'h1v1h-1Z'}));
   const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
   el.setAttribute('aria-hidden','true');el.setAttribute('viewBox','0 0 '+w+' '+h);el.setAttribute('shape-rendering','crispEdges');
   for(const [p,d] of Object.entries(paths)){
     const path=document.createElementNS(el.namespaceURI,'path');
     path.setAttribute('fill',color[p]);path.setAttribute('d',d);el.append(path);
   }
   icons.set(key,el);
 }
 const use=name=>icons.get(name).cloneNode(true);
 document.querySelectorAll('[data-art]').forEach(el=>el.append(use(el.dataset.art)));
 return use;
})();
