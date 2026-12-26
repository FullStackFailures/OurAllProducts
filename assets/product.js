(async()=>{
"use strict";
const $=id=>document.getElementById(id);
const params=new URLSearchParams(window.location.search);
const requestedId=params.get("id")||"";
const slugify=value=>(value||"product").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const iconArrow='<span aria-hidden="true">↗</span>';

let site,data;
const loading=$("product-loading");
function fail(network){
  loading.hidden=true;
  const box=$("product-error");
  box.hidden=false;
  if(!network)return;
  box.querySelector(".eyebrow").textContent="COULDN'T LOAD";
  box.querySelector("h1").textContent="This product didn't load.";
  box.querySelector("p").textContent="Check your connection and try again.";
  const retry=box.querySelector("a");
  retry.textContent="Try again";
  retry.href=location.href;
}
try{
  [site,data]=await Promise.all(["data/site.json","data/products.json"].map(url=>
    fetch(url).then(response=>{
      if(!response.ok)throw new Error("Could not load "+url);
      return response.json();
    })
  ));
}catch(error){
  console.error(error);
  fail(true);
  return;
}

const footerCopy=$("footer").querySelector("#footer");
if(footerCopy)footerCopy.textContent=site.footer||"";
const products=Array.isArray(data.products)?data.products:[];
const types=data.types||{};
const product=products.find(item=>(item.id||slugify(item.title))===requestedId);

if(!product){
  fail(false);
  return;
}

loading.hidden=true;
$("product-page").hidden=false;
if (window.siteExperience?.observe) window.siteExperience.observe($("product-page"));
document.title=(product.title||"Product")+" — "+(site.name||"The Fullstack Failures");
const description=product.description||"A project by The Fullstack Failures.";
const metaDescription=document.querySelector('meta[name="description"]');
if(metaDescription)metaDescription.setAttribute("content",description);
const ogTitle=document.querySelector('meta[property="og:title"]');
if(ogTitle)ogTitle.setAttribute("content",document.title);
const ogDescription=document.querySelector('meta[property="og:description"]');
if(ogDescription)ogDescription.setAttribute("content",description);

const type=types[product.type]||{};
$("product-category").textContent=type.label||"PRODUCT";

const title=$("product-title");
title.replaceChildren(document.createTextNode(product.title||"Untitled"));
const titleDot=document.createElement("span");
titleDot.textContent=".";
title.append(titleDot);

const productIcon=$("product-icon");
const iconPath=typeof product.icon==="string"?product.icon.trim():"";
if(iconPath){
  productIcon.src=iconPath;
  productIcon.alt=(product.title||"Product")+" icon";
}else{
  productIcon.hidden=true;
}

const badgeText=Object.prototype.hasOwnProperty.call(product,"badge")
  ?(typeof product.badge==="string"?product.badge.trim():"")
  :(product.new?"Just launched":"");
if(badgeText){
  $("product-badge").textContent=badgeText;
  $("product-badge").hidden=false;
}

$("product-description").textContent=description;

const metaValues=[
  type.platform,
  product.price,
  product.version,
  product.size
].filter(value=>typeof value==="string"&&value.trim());
const meta=$("product-meta");
meta.replaceChildren();
metaValues.forEach(value=>{
  const item=document.createElement("span");
  item.textContent=value;
  meta.append(item);
});
meta.hidden=metaValues.length===0;

const buttonText=(typeof product.button==="string"?product.button.trim():"")||type.action||"Open";
const ctaUrl=typeof product.url==="string"?product.url.trim():"";
function configureCta(anchor){
  if(!ctaUrl){
    anchor.hidden=true;
    return;
  }
  anchor.href=ctaUrl;
  anchor.target="_blank";
  anchor.rel="noopener noreferrer";
  anchor.replaceChildren(document.createTextNode(buttonText));
  const arrow=document.createElement("span");
  arrow.setAttribute("aria-hidden","true");
  arrow.textContent="↗";
  anchor.append(arrow);
}
configureCta($("product-cta"));
configureCta($("product-cta-secondary"));

const details=Array.isArray(product.details)
  ?product.details
  :(typeof product.details==="string"?[product.details]:[description]);
const detailsContainer=$("product-details");
details.filter(line=>typeof line==="string"&&line.trim()).forEach(line=>{
  const paragraph=document.createElement("p");
  paragraph.textContent=line;
  detailsContainer.append(paragraph);
});

const features=Array.isArray(product.features)
  ?product.features.filter(item=>typeof item==="string"&&item.trim())
  :[];
if(features.length){
  $("product-features-section").hidden=false;
  const list=$("product-features");
  features.forEach(feature=>{
    const item=document.createElement("li");
    item.textContent=feature;
    list.append(item);
  });
}

const screenshots=Array.isArray(product.screenshots)?product.screenshots:[];
const gallery=$("product-gallery");
const gallerySection=$("product-gallery-section");
const validScreenshots=screenshots.map((shot,index)=>{
  if(typeof shot==="string")return {src:shot,alt:(product.title||"Product")+" screenshot "+(index+1),caption:""};
  if(shot&&typeof shot==="object"&&typeof shot.src==="string")return {
    src:shot.src,
    alt:shot.alt||((product.title||"Product")+" screenshot "+(index+1)),
    caption:shot.caption||""
  };
  return null;
}).filter(shot=>shot&&shot.src.trim());

if(validScreenshots.length){
  gallerySection.hidden=false;
  validScreenshots.forEach(shot=>{
    const figure=document.createElement("figure");
    figure.className="detail-screenshot";
    const link=document.createElement("a");
    link.className="detail-screenshot-link";
    link.href=shot.src;
    link.target="_blank";
    link.rel="noopener noreferrer";
    link.setAttribute("aria-label","Open image: "+shot.alt);
    const image=document.createElement("img");
    image.src=shot.src;
    image.alt=shot.alt;
    image.loading="lazy";
    image.decoding="async";
    image.addEventListener("error",()=>{
      figure.remove();
      if(!gallery.children.length)gallerySection.hidden=true;
    });
    link.append(image);
    figure.append(link);
    if(shot.caption){
      const caption=document.createElement("figcaption");
      caption.textContent=shot.caption;
      figure.append(caption);
    }
    gallery.append(figure);
  });
}

const information=$("product-information");
const infoRows=[
  ["Category",type.label||product.type||"Other"],
  ["Platform",type.platform||""],
  ["Price",product.price||""],
  ["Version",product.version||""],
  ["Size",product.size||""]
].filter(row=>typeof row[1]==="string"&&row[1].trim());
infoRows.forEach(([label,value])=>{
  const row=document.createElement("div");
  row.className="detail-info-row";
  const name=document.createElement("span");
  name.textContent=label;
  const content=document.createElement("strong");
  content.textContent=value;
  row.append(name,content);
  information.append(row);
});

// gallery: fits | start | middle | end
const prev=$("gallery-prev"),next=$("gallery-next");
function syncGallery(){
  const max=gallery.scrollWidth-gallery.clientWidth;
  prev.parentElement.hidden=max<=2;
  prev.disabled=gallery.scrollLeft<=2;
  next.disabled=gallery.scrollLeft>=max-2;
}
const step=dir=>gallery.scrollBy({left:dir*gallery.clientWidth*.85,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
prev.addEventListener("click",()=>step(-1));
next.addEventListener("click",()=>step(1));
gallery.addEventListener("scroll",syncGallery,{passive:true});
gallery.addEventListener("load",syncGallery,true);
if(typeof ResizeObserver==="function")new ResizeObserver(syncGallery).observe(gallery);
else window.addEventListener("resize",syncGallery);
})();