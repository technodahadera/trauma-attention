import {validInvite} from './secure.js';
export const $=(s,p=document)=>p.querySelector(s);
export const app=$('#app'), modal=$('#message'), aside=$('#topAside');
export const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
export const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function get(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
export function put(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
export function readInvite(){
 const [code,secret,pub,mode]=location.hash.slice(1).split('.');
 const j={code,secret,pub,mode:mode==='6'?6:2};return validInvite(j)?j:null;
}
export function inviteURL(invite){const u=new URL('students.html',location.href);if(location.search.includes('testRelay'))u.searchParams.set('testRelay','1');u.hash=[invite.code,invite.secret,invite.pub,invite.mode].join('.');return u.href;}
export function announcement(markup,fn){modal.innerHTML='<div class="stack">'+markup+'</div>';modal.showModal();const b=$('#modalGo',modal);b.focus();b.onclick=()=>{modal.close();fn?.()};}
modal.addEventListener('cancel',e=>e.preventDefault());
export const moveTop=()=>{app.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});};
