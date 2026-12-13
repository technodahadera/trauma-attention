import fs from 'node:fs';
const pal=['#d6c5f4','#d6e8fa','#fce1ac','#ead5bd','#daebd8','#ffd6b9','#fae1c9','#fae7ad','#cce9ef','#f4d9b2','#d9e8cf','#dcd8f4','#d5ddef','#f6dedf','#e5d8fa','#fae8bd','#d2e5ee','#d9e8f8','#f1e0cf','#d8e9d8'];
const props=[
 '<path d="M0 88Q112 89 182 17v117H0" fill="#a896c2"/><path d="M721 80q87-17 179-68v122H721" fill="#b7a6ce"/>',
 '<path d="M0 117h900M28 144h146m84 0h110m390 0h101" stroke="#ffffe7" stroke-width="10" opacity=".7"/><path d="M792 115h67l-33-84h-22m-10 96a15 15 0 1 1 0-30m62 29a15 15 0 1 1 0-30" stroke="#5578a2" stroke-width="8" fill="none"/>',
 '<g fill="#b78262"><rect x="10" y="-100" width="190" height="229" rx="10"/><rect x="700" y="-100" width="190" height="229" rx="10"/></g><path d="M16-22h180m-180 57h180m510-57h179m-179 57h179" stroke="#ffe2b1" stroke-width="12"/><g fill="#edaa63"><rect x="35" y="5" width="34" height="28"/><rect x="114" y="-53" width="25" height="30"/><rect x="772" y="-68" width="46" height="45"/></g>',
 '<path d="M135 135l39-230m50 230-40-230m-38 180h66m-57-47h50m-43-44h35m-29-45h23" stroke="#a77b60" stroke-width="12" stroke-linecap="round"/>',
 '<path d="M688 -12L837 50L770 93L632 26z" fill="#a67b54"/><path d="M782 64l51-53" stroke="#a67b54" stroke-width="15" stroke-linecap="round"/>',
 '<path d="M16 145h868M51 89h798" stroke="#fff5d9" stroke-width="8"/><path d="M768 110V-72h-85" fill="none" stroke="#78618f" stroke-width="8"/><rect x="650" y="-91" width="77" height="45" rx="4" fill="#f9eee4"/><ellipse cx="684" cy="-43" rx="29" ry="7" fill="none" stroke="#a04b42" stroke-width="7"/>',
 '<path d="M0 20h205v120H0m682-120h218v120H682" fill="#bd9174"/><path d="M0 17h220M672 17h228" stroke="#f8edd3" stroke-width="12"/><path d="M718 6q52 0 81-12l71-7m-128 2c-21-32 32-26 5-68m58 70c-23-27 18-42 6-75" fill="none" stroke="#9c8987" opacity=".65" stroke-width="12" stroke-linecap="round"/>',
 '<rect x="16" y="-73" width="171" height="147" rx="12" fill="#cfac8c"/><path d="M44 -39h99v75H44z" fill="#e7d6ec"/><ellipse cx="769" cy="52" rx="18" ry="11" fill="#dd9d31"/><path d="M764 47l-3 10m12-10-3 10" stroke="#63505c" stroke-width="4"/>',
 '<path d="M0 28q141-45 301-4t298 9 301-9v40q-150 38-301 8T301 64 0 70z" fill="#72b6c5"/><path d="M0 80q151-40 300-5t300 8 300-8" stroke="#fff4d7" stroke-width="9" fill="none"/>',
 '<path d="M5 116q260-105 487-72t408-49v98q-240 84-413 48T5 185z" fill="#d6a87b"/><path d="M29 143q196-96 427-53" fill="none" stroke="#ead0a5" stroke-width="5"/>',
 '<path d="M40 88l165-22 45 67-172 20Z" fill="#cab4ec"/><path d="M85 120l151-13M111 83l44 66" stroke="#fff1e9" stroke-width="6"/><rect x="96" y="60" width="70" height="33" rx="10" fill="#c58b62"/>',
 '<path d="M730 46h97m-96 0v46m92-46v46m-85-75h76" stroke="#655282" stroke-width="12" fill="none"/>',
 '<path d="M0 997h900M0 101h900" stroke="#f6eece" stroke-width="10"/><path d="M765 105h67l-33-84h-22" stroke="#587279" stroke-width="8" fill="none"/>',
 '<path d="M86 69l32-34 12 33zm45 19 35-27 8 34zm602-9 35-48 18 55z" fill="#b2dbe0" stroke="#7aaab5" stroke-width="3"/>',
 '<path d="M119 121l77-194m-5 0 70 201m-116-67h93m-78-39h67m-53-56h43m531-36 102 187H712" stroke="#b97465" stroke-width="10" fill="none"/>',
 '<circle cx="745" cy="-65" r="47" fill="#efb964"/><path d="M0 95l141-110 137 110 149-61 193 91" fill="#e2b37c"/>',
 '<path d="M0 95h246l-73-180H0m680-5h220V72H714" fill="#79bccd"/><path d="M23 66h181m505-9h180" stroke="#eff4ec" stroke-width="7"/>',
 '<path d="M0 42q160-83 311-59t300 30 289-42v108q-142 62-304 16T311 56 0 110z" fill="#86bfd4"/><path d="M8 49q62-30 108-37m658 50 111-32" stroke="#daedf4" stroke-width="6" fill="none"/>',
 '<path d="M657 96V-69l116-60 114 60V96z" fill="#c39177"/><rect x="754" y="-17" width="77" height="113" rx="5" fill="#ac7968"/><path d="M720 100q-30 21-63 1l17-12z" fill="#d3a448"/>',
 '<path d="M0 120q204-86 436-37t464-68v110q-179 91-452 44T0 196" fill="#bc9d73"/>'
];
const sets=[['#dd846a','#685a8e'],['#627fa4','#cf896f'],['#8e6195','#727da2'],['#697caa','#bc765e'],['#a76c97','#617d9a'],['#df805b','#576cb1'],['#97739e','#668780'],['#c08154','#7e70ab'],['#788fc0','#c48073'],['#607ca6','#b07eae'],['#797aab','#d1975c'],['#a56d9b','#567ba4'],['#7e76aa','#b66c73'],['#d08a6c','#7a83a7'],['#ba78a6','#697da2'],['#cd8556','#8375ab'],['#6792b4','#b37899'],['#7186b1','#ab7e9d'],['#a87c5e','#8173a6'],['#7975a5','#bd826b']];
const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="11" fill="#dc8a80" opacity=".84"/>';
const actor=(shirt,pants,i)=> {
const skin=['#dba781','#b77c5f','#e8bb93','#996a55'][i%4];
const light=['#f4cba8','#d39b78','#f5d4b5','#be9077'][i%4];
const hair=['#634d56','#3f3549','#855e4e','#57454e'][i%4];
return '<g transform="translate(420 226) rotate('+([-6,7,-3,8][i%4])+')"><ellipse cx="38" cy="211" rx="155" ry="26" fill="#533854" opacity=".17"/><path d="M-5 144Q55 133 80 168l38 27h43q19 1 13 19H98l-62-29-60 25h-56q-20 0-16-18l57-12z" fill="'+pants+'"/><path d="M-14 54Q35 36 72 61l25 91q-45 36-119-5z" fill="url(#shirt)"/><path d="M-8 65q-29 23-50 56l35 22 35-47m62-28 35 58-29 38" fill="none" stroke="'+skin+'" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><rect x="17" y="39" width="27" height="27" rx="11" fill="'+skin+'"/><ellipse cx="25" cy="13" rx="54" ry="50" fill="url(#skin)"/><path d="M-29 6q-4-41 32-53 45-15 66 21L74 2Q55 3 37-17 16-4-29 6z" fill="'+hair+'"/><ellipse cx="8" cy="18" rx="3.5" ry="5" fill="#3d3045"/><ellipse cx="41" cy="17" rx="3.5" ry="5" fill="#3d3045"/><path d="M18 36q7-6 14 0" stroke="#6b4651" stroke-width="3" fill="none"/>'+dot(i%3===0?104:i%3===1?-43:68,i%3===0?181:i%3===1?120:35)+'</g><defs><linearGradient id="skin" x2="1" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+skin+'"/></linearGradient><linearGradient id="shirt" x2="0" y2="1"><stop stop-color="'+shirt+'"/><stop offset="1" stop-color="'+pants+'"/></linearGradient></defs>';
};
for(let i=0;i<20;i++){
 const [shirt,pants]=sets[i];const icon=i===0?'<g transform="translate(259 425) rotate(12)"><rect width="111" height="19" rx="9" fill="#ab6a68"/><circle cx="21" cy="23" r="7" fill="#675381"/><circle cx="88" cy="23" r="7" fill="#675381"/></g>':i===9||i===19?'<g transform="translate(695 385)" fill="none" stroke="#6e7898" stroke-width="6"><circle r="25"/><circle cx="90" r="25"/><path d="m0 0 27-35L56 0H0m56 0 15-42 19 42m-77-36h22"/></g>':'';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560"><defs><radialGradient id="sky" cx=".28" cy=".05" r=".86"><stop stop-color="#fff3dc"/><stop offset="1" stop-color="'+pal[i]+'"/></radialGradient><linearGradient id="floor" x2="0" y2="1"><stop stop-color="'+pal[i]+'"/><stop offset="1" stop-color="#f3dbce"/></linearGradient></defs><rect width="900" height="560" fill="url(#sky)"/><circle cx="154" cy="89" r="42" fill="#fff1d4" opacity=".7"/><path d="M0 297q180-46 337 23t291-2 272-28v270H0z" fill="url(#floor)"/><g transform="translate(0 281)">'+props[i]+'</g><ellipse cx="465" cy="432" rx="240" ry="55" fill="#fff7e6" opacity=".46"/>'+actor(shirt,pants,i)+icon+'<path d="M41 43h35M41 43v30m818-30h-35m35 0v30M41 517h35m-35 0v-30m818 30h-35m35 0v-30" stroke="#fffafa" stroke-width="5" opacity=".78" stroke-linecap="round" fill="none"/></svg>';
 fs.writeFileSync('public/assets/scene-'+(i+1)+'.svg',svg);
}
