const INVITATION_URL = "https://zulpratama21.github.io/anggun-deco/";
const MUSIC_START_SECONDS = 0;

const weddingConfig = {
  couple: {
    bride: { fullName:"DESWITA ANGGUN MAHARANI", nickname:"ANGGUN", father:"AGUS HERMAWAN", mother:"NINA HERLINA", birthOrder:1 },
    groom: { fullName:"DEDE KOMARA", nickname:"DECO", father:"ADE KUSBAYAN", mother:"YANI MARYANI", birthOrder:6 }
  },
  event: { dateTime:"2026-12-26T07:30:00+07:00", mapUrl:"https://maps.app.goo.gl/xpsguVt1j2Xkp4fy8?g_st=ic", address:"Kp. Bojong Kanyere, RT 05/RW 04, Rancapanggung, Cililin" },
  media: {
    gallery:["image/IMG_4201.JPEG","image/IMG_4216.JPEG","image/IMG_4220.JPEG","image/IMG_4221.JPEG","image/IMG_4229.JPEG","image/IMG_4258.JPEG","image/IMG_4263.JPEG","image/IMG_4269.JPEG","image/IMG_4350.JPEG","image/IMG_4377.JPEG","image/IMG_4439.JPEG","image/IMG_4452.JPEG"],
    audio:"media/music.mp3"
  },
  qr: { invitationUrl:INVITATION_URL },
  hashtag:"#DECOtogetherwithANGGUNforever"
};

const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];

function setGuestName(){
  const guest=new URLSearchParams(window.location.search).get("to")?.trim();
  if(guest){
    $("#guestName").textContent=guest;
    $("#guestName").hidden=false;
  }
}

function openInvitation(){
  const cover=$("#cover"), invitation=$("#invitation");
  cover.classList.add("is-open");
  invitation.classList.add("is-visible");
  invitation.setAttribute("aria-hidden","false");
  document.body.style.overflow="";
  setTimeout(()=>$("#hero").scrollIntoView({behavior:"smooth"}),500);
  setupMusic();
}

let musicInitialized=false;
function setupMusic(){
  if(musicInitialized)return;
  musicInitialized=true;
  const control=$("#musicControl"),audio=$("#backgroundMusic");
  audio.src=weddingConfig.media.audio;
  control.hidden=false;
  audio.playsInline=true;

  function updateMusicControl(){
    const playing=!audio.paused&&!audio.ended;
    control.classList.toggle("is-playing",playing);
    control.textContent=playing?"Ⅱ":"♫";
    control.setAttribute("aria-label",playing?"Jeda musik":"Putar musik");
  }

  function playMusic(){
    if(MUSIC_START_SECONDS>0){
      const setStartTime=()=>{audio.currentTime=Math.min(MUSIC_START_SECONDS,audio.duration||MUSIC_START_SECONDS)};
      if(audio.readyState>=1)setStartTime();
      else audio.addEventListener("loadedmetadata",setStartTime,{once:true});
    }
    const playback=audio.play();
    if(playback)playback.then(updateMusicControl).catch(()=>{updateMusicControl();showToast("Musik tidak dapat diputar. Periksa file audio atau pengaturan browser.")});
  }

  audio.addEventListener("play",updateMusicControl);
  audio.addEventListener("pause",updateMusicControl);
  audio.addEventListener("error",()=>showToast("File musik tidak dapat dimuat."));
  control.addEventListener("click",()=>audio.paused?playMusic():audio.pause());
  playMusic();
}

function startCountdown(){
  const target=new Date(weddingConfig.event.dateTime).getTime();
  function update(){
    const distance=target-Date.now();
    if(distance<=0){
      $("#countdown").innerHTML='<div style="grid-column:1/-1;aspect-ratio:auto;padding:18px"><strong>Acara sedang berlangsung atau telah terlaksana</strong></div>';
      return;
    }
    const values={
      days:Math.floor(distance/86400000),
      hours:Math.floor(distance%86400000/3600000),
      minutes:Math.floor(distance%3600000/60000),
      seconds:Math.floor(distance%60000/1000)
    };
    Object.entries(values).forEach(([key,value])=>$("#"+key).textContent=String(value).padStart(2,"0"));
  }
  update();
  setInterval(update,1000);
}

function showToast(message){
  const toast=$("#toast");
  toast.textContent=message;toast.classList.add("is-visible");
  clearTimeout(showToast.timeout);
  showToast.timeout=setTimeout(()=>toast.classList.remove("is-visible"),2400);
}

async function copyText(text){
  try{
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true}
  }catch(_){}
  const textarea=document.createElement("textarea");
  textarea.value=text;textarea.style.position="fixed";textarea.style.opacity="0";
  document.body.appendChild(textarea);textarea.select();
  const copied=document.execCommand("copy");textarea.remove();return copied;
}

function setupCopyButtons(){
  $$(".copy-button").forEach(button=>button.addEventListener("click",async()=>{
    const copied=await copyText(button.dataset.copy);
    showToast(copied?`${button.dataset.label} berhasil disalin`:"Gagal menyalin. Silakan coba lagi.");
  }));
}

function setupQRCode(){
  const container=$("#qrCode"),status=$("#qrStatus"),downloadButton=$("#downloadQr");
  if(typeof QRCode!=="function"){
    status.textContent="QR Code tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.";
    return;
  }
  try{
    new QRCode(container,{
      text:weddingConfig.qr.invitationUrl,
      width:200,
      height:200,
      colorDark:"#51464A",
      colorLight:"#FFFFFF",
      correctLevel:QRCode.CorrectLevel.M
    });
    const qrImage=container.querySelector("canvas, img");
    if(!qrImage){
      status.textContent="QR Code gagal dibuat. Silakan muat ulang halaman.";
      return;
    }
    status.textContent="Pindai untuk membuka URL undangan resmi.";
    downloadButton.hidden=false;
    downloadButton.addEventListener("click",()=>{
      const canvas=container.querySelector("canvas");
      const image=container.querySelector("img");
      const dataUrl=canvas?canvas.toDataURL("image/png"):image?.src;
      if(!dataUrl){
        status.textContent="QR Code belum siap diunduh.";
        return;
      }
      const link=document.createElement("a");
      link.href=dataUrl;
      link.download="anggun-deco-undangan-qr.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }catch(_){
    status.textContent="QR Code gagal dibuat. Silakan muat ulang halaman.";
  }
}

function setupGallery(){
  const grid=$("#galleryGrid"), lightbox=$("#lightbox"), lightboxImage=$("#lightboxImage");
  const items=weddingConfig.media.gallery;
  let activeIndex=0;
  lightboxImage.src=items[0];
  items.forEach((src,index)=>{
    const button=document.createElement("button");
    button.className="gallery__item reveal";button.type="button";button.setAttribute("aria-label",`Buka foto ${index+1}`);
    const image=document.createElement("img");
    image.src=src;image.alt=`Momen Anggun dan Deco ${index+1}`;image.loading="lazy";image.width=3504;image.height=2336;
    button.appendChild(image);button.addEventListener("click",()=>openLightbox(index));grid.appendChild(button);
  });
  function openLightbox(index){activeIndex=index;lightboxImage.src=items[activeIndex];lightboxImage.alt=`Momen Anggun dan Deco ${activeIndex+1}`;lightbox.hidden=false;document.body.style.overflow="hidden";$(".lightbox__close").focus()}
  function closeLightbox(){lightbox.hidden=true;document.body.style.overflow=""}
  function navigate(direction){activeIndex=(activeIndex+direction+items.length)%items.length;lightboxImage.src=items[activeIndex];lightboxImage.alt=`Momen Anggun dan Deco ${activeIndex+1}`}
  $(".lightbox__close").addEventListener("click",closeLightbox);
  $(".lightbox__nav--prev").addEventListener("click",()=>navigate(-1));
  $(".lightbox__nav--next").addEventListener("click",()=>navigate(1));
  lightbox.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox()});
  document.addEventListener("keydown",event=>{
    if(lightbox.hidden)return;
    if(event.key==="Escape")closeLightbox();
    if(event.key==="ArrowLeft")navigate(-1);
    if(event.key==="ArrowRight")navigate(1);
  });
}

function setupReveal(){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}});
  },{threshold:.12});
  $$(".reveal").forEach(el=>observer.observe(el));
  const toTop=$("#toTop");
  window.addEventListener("scroll",()=>toTop.classList.toggle("is-visible",window.scrollY>700),{passive:true});
  toTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
}

document.addEventListener("DOMContentLoaded",()=>{
  document.body.style.overflow="hidden";
  setGuestName();
  setupCopyButtons();
  setupQRCode();
  setupGallery();
  setupReveal();
  startCountdown();
  $("#openInvitation").addEventListener("click",openInvitation);
});
