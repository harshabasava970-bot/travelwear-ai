import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, CheckCircle, Sparkles, Camera, MapPin } from "lucide-react";
import toast from "react-hot-toast";

// ── CV: Skin Tone Detection via Canvas color histogram ────────────────────────
const analyzeSkinTone = (img) => {
  const c = document.createElement("canvas"); c.width=100; c.height=100;
  const ctx = c.getContext("2d"); ctx.drawImage(img,0,0,100,100);
  const d = ctx.getImageData(0,0,100,100).data;
  let r=0,g=0,b=0,n=0;
  for(let i=0;i<d.length;i+=4){
    if(d[i]>60&&d[i+1]>40&&d[i+2]>20&&d[i]>d[i+2]&&d[i]>d[i+1]*0.8){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
  }
  if(!n) return null;
  r=Math.round(r/n);g=Math.round(g/n);b=Math.round(b/n);
  const hex="#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("");
  const br=(r*299+g*587+b*114)/1000;
  let tone,desc,best,avoid;
  if(br>180){tone="Fair";desc="Cool/neutral undertones";best=["#2C3E50","#8B4513","#2E8B57","#4B0082","#8B0000"];avoid=["#FFFACD","#FFEFD5"];}
  else if(br>140){tone="Light";desc="Warm/neutral undertones";best=["#1a1a2e","#8B0000","#006400","#4B0082","#8B4513"];avoid=["#FFE4B5","#FFDAB9"];}
  else if(br>100){tone="Medium";desc="Warm/olive undertones";best=["#FFFFFF","#FFD700","#00CED1","#FF6347","#9370DB"];avoid=["#8B4513"];}
  else if(br>60){tone="Tan";desc="Warm/golden undertones";best=["#FFFFFF","#FFD700","#87CEEB","#98FB98","#FF69B4"];avoid=["#D2691E"];}
  else{tone="Deep";desc="Rich/warm undertones";best=["#FFFFFF","#FFD700","#FF69B4","#00FFFF","#7FFF00"];avoid=["#000080"];}
  return {hex,tone,desc,best,avoid};
};

const loadImage = (src) => new Promise((res,rej)=>{
  const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>res(img);img.onerror=rej;img.src=src;
});

const WEATHER_TYPES = [
  { id:"hot",   label:"Hot & Sunny",   icon:"☀️", temp:"30°C+",
    colors:["#FFFFFF","#F0E68C","#87CEEB","#98FB98","#FFE4B5"],
    fabrics:["Cotton","Linen","Chiffon"],
    outfits:["Light cotton tee","Linen shirt","Flowy sundress","Shorts","Breathable trousers"],
    accessories:["Wide-brim hat","UV sunglasses","SPF 50+ sunscreen","Sandals"] },
  { id:"mild",  label:"Mild & Pleasant",icon:"🌤️", temp:"18–28°C",
    colors:["#6B8E23","#4682B4","#CD853F","#9370DB","#20B2AA"],
    fabrics:["Cotton","Denim","Light wool"],
    outfits:["Casual shirt","Jeans or chinos","Light jacket","Polo tee","Midi dress"],
    accessories:["Sneakers","Light scarf","Sunglasses","Tote bag"] },
  { id:"rainy", label:"Rainy",          icon:"🌧️", temp:"15–25°C",
    colors:["#4A4A8A","#2E8B57","#8B4513","#696969","#2F4F4F"],
    fabrics:["Waterproof","Quick-dry","Nylon"],
    outfits:["Waterproof raincoat","Quick-dry trousers","Layered tops","Waterproof jacket"],
    accessories:["Compact umbrella","Waterproof boots","Waterproof bag cover","Rain shoes"] },
  { id:"cold",  label:"Cold & Wintry",  icon:"❄️", temp:"Below 10°C",
    colors:["#2C3E50","#8B4513","#4B0082","#8B0000","#2E4057"],
    fabrics:["Wool","Fleece","Thermal","Down"],
    outfits:["Heavy jacket/parka","Thermal inner wear","Woolen sweater","Fleece hoodie","Insulated trousers"],
    accessories:["Woolen scarf","Thermal gloves","Beanie","Insulated boots"] },
];

const TRAVEL_TYPES = [
  { id:"beach",    label:"Beach",    icon:"🏖️" },
  { id:"mountain", label:"Mountain", icon:"🏔️" },
  { id:"city",     label:"City",     icon:"🏙️" },
  { id:"desert",   label:"Desert",   icon:"🏜️" },
];

const TryOnPage = () => {
  const [userPhotoUrl,setUserPhotoUrl]=useState(null);
  const [skinTone,setSkinTone]=useState(null);
  const [selectedWeather,setSelectedWeather]=useState("mild");
  const [selectedTravel,setSelectedTravel]=useState("city");

  const onDrop=useCallback((files)=>{
    const file=files[0];if(!file)return;
    const url=URL.createObjectURL(file);
    setUserPhotoUrl(url);setSkinTone(null);
    loadImage(url).then(img=>{
      const tone=analyzeSkinTone(img);
      setSkinTone(tone);
      toast.success("Skin tone analyzed! 🎨 "+tone.tone+" tone detected");
    }).catch(()=>toast.error("Failed to load image"));
  },[]);

  const {getRootProps,getInputProps,isDragActive}=useDropzone({
    onDrop,accept:{"image/*":[".jpg",".jpeg",".png",".webp"]},maxFiles:1,maxSize:10*1024*1024,
  });

  const weather=WEATHER_TYPES.find(w=>w.id===selectedWeather);

  // Combined best colors: intersection of skin tone best + weather colors
  const combinedColors = skinTone
    ? [...new Set([...skinTone.best.slice(0,3), ...weather.colors.slice(0,3)])]
    : weather.colors;

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      <div className="max-w-6xl mx-auto px-6 py-10">

        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" /> AI Skin Tone Analysis · Weather-Based Color Advisor
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">🎨 Smart Style Advisor</h1>
          <p className="text-slate-400 text-lg">Upload your photo to get personalized outfit color recommendations based on your skin tone and travel weather</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Col 1: Upload + Skin Tone ──────────────────────────────────── */}
          <div className="space-y-5">
            <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">1</div>
                <div><h2 className="text-white font-bold">Upload Your Photo</h2><p className="text-slate-400 text-xs">Skin tone auto-detected via CV</p></div>
                {skinTone&&<CheckCircle className="w-5 h-5 text-green-400 ml-auto flex-shrink-0" />}
              </div>

              <div {...getRootProps()} className={"relative border-2 border-dashed rounded-2xl cursor-pointer transition-all overflow-hidden "+(isDragActive?"border-indigo-400 bg-indigo-500/10":userPhotoUrl?"border-green-500/40":"border-slate-600 hover:border-indigo-500/50")} style={{height:"200px"}}>
                <input {...getInputProps()} />
                {userPhotoUrl?(
                  <div className="absolute inset-0">
                    <img src={userPhotoUrl} alt="Your photo" className="w-full h-full object-cover object-top" />
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/50 transition-all flex items-center justify-center opacity-0 hover:opacity-100 rounded-2xl">
                      <div className="text-center"><Camera className="w-6 h-6 text-white mx-auto mb-1" /><p className="text-white text-sm">Click to change</p></div>
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-green-500/20 border border-green-500/40 rounded-full backdrop-blur-sm">
                      <CheckCircle className="w-3 h-3 text-green-400" /><span className="text-green-400 text-xs">Analyzed</span>
                    </div>
                  </div>
                ):(
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700"><Upload className="w-6 h-6 text-slate-400" /></div>
                    <div className="text-center"><p className="text-slate-200 font-medium">Drop your photo here</p><p className="text-slate-500 text-xs mt-1">JPG, PNG, WebP · Max 10MB</p></div>
                  </div>
                )}
              </div>

              {skinTone?(
                <div className="mt-4 p-4 bg-slate-800/60 border border-slate-700 rounded-2xl">
                  <p className="text-slate-300 text-sm font-semibold mb-3">🎨 Detected Skin Tone</p>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-2xl border-2 border-slate-600 shadow-lg flex-shrink-0" style={{backgroundColor:skinTone.hex}} />
                    <div>
                      <p className="text-white font-bold text-lg">{skinTone.tone}</p>
                      <p className="text-slate-400 text-xs">{skinTone.desc}</p>
                      <p className="text-slate-500 text-xs font-mono mt-0.5">{skinTone.hex}</p>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs mb-2">✅ Colors that suit your skin tone:</p>
                  <div className="flex gap-2 mb-3">
                    {skinTone.best.map((c,i)=>(
                      <div key={i} className="flex flex-col items-center gap-1 flex-1">
                        <div className="w-full h-8 rounded-lg border border-slate-600" style={{backgroundColor:c}} title={c} />
                        <span className="text-slate-600 text-xs font-mono">{c.substring(1)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-slate-500 text-xs mb-1.5">❌ Colors to avoid:</p>
                  <div className="flex gap-2">
                    {skinTone.avoid.map((c,i)=>(
                      <div key={i} className="w-8 h-8 rounded-lg border border-red-500/30 opacity-50" style={{backgroundColor:c}} title={c} />
                    ))}
                  </div>
                </div>
              ):(
                <div className="mt-4 p-4 bg-slate-800/40 border border-slate-700 rounded-2xl text-center">
                  <p className="text-slate-400 text-sm">Upload your photo to detect skin tone automatically</p>
                  <p className="text-slate-500 text-xs mt-1">Uses Canvas API color histogram analysis</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Col 2: Weather + Travel Type ──────────────────────────────── */}
          <div className="space-y-5">
            <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">2</div>
                <div><h2 className="text-white font-bold">Select Weather</h2><p className="text-slate-400 text-xs">At your destination</p></div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {WEATHER_TYPES.map(({id,label,icon,temp})=>(
                  <button key={id} onClick={()=>setSelectedWeather(id)}
                    className={"p-3 rounded-2xl border-2 transition-all text-left "+(selectedWeather===id?"border-orange-500 bg-orange-500/10":"border-slate-700 hover:border-slate-600 bg-slate-800/40")}>
                    <div className="text-2xl mb-1">{icon}</div>
                    <p className={"text-sm font-semibold "+(selectedWeather===id?"text-orange-300":"text-slate-300")}>{label}</p>
                    <p className="text-slate-500 text-xs">{temp}</p>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">3</div>
                <div><h2 className="text-white font-bold">Travel Type</h2><p className="text-slate-400 text-xs">Where are you going?</p></div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {TRAVEL_TYPES.map(({id,label,icon})=>(
                  <button key={id} onClick={()=>setSelectedTravel(id)}
                    className={"p-3 rounded-xl border-2 transition-all text-center "+(selectedTravel===id?"border-green-500 bg-green-500/10":"border-slate-700 hover:border-slate-600 bg-slate-800/40")}>
                    <div className="text-xl mb-1">{icon}</div>
                    <p className={"text-xs font-medium "+(selectedTravel===id?"text-green-300":"text-slate-400")}>{label}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-6">
              <p className="text-slate-300 font-semibold mb-4">👗 Recommended Outfits for {weather.icon} {weather.label}</p>
              <ul className="space-y-2 mb-5">
                {weather.outfits.map((item,i)=>(
                  <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>
              <p className="text-slate-300 font-semibold mb-3">🎒 Accessories</p>
              <ul className="space-y-2 mb-5">
                {weather.accessories.map((item,i)=>(
                  <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>
              <p className="text-slate-300 font-semibold mb-2">🧵 Best Fabrics</p>
              <div className="flex gap-2 flex-wrap">
                {weather.fabrics.map((f,i)=>(
                  <span key={i} className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg">{f}</span>
                ))}
              </div>
            </div>
          </div>

          {/* ── Col 3: Color Recommendations ──────────────────────────────── */}
          <div className="space-y-5">
            <div className="bg-slate-900/70 border border-slate-700/50 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 bg-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">4</div>
                <div><h2 className="text-white font-bold">Your Color Palette</h2><p className="text-slate-400 text-xs">Skin tone + weather combined</p></div>
              </div>

              <div className="p-4 bg-slate-800/60 border border-orange-500/20 rounded-2xl mb-4">
                <p className="text-orange-300 font-semibold text-sm mb-3">{weather.icon} Colors for {weather.label} weather:</p>
                <div className="flex gap-2 mb-2">
                  {weather.colors.map((c,i)=>(
                    <div key={i} className="flex flex-col items-center gap-1 flex-1">
                      <div className="w-full h-10 rounded-xl border border-slate-600 shadow" style={{backgroundColor:c}} title={c} />
                      <span className="text-slate-600 text-xs font-mono">{c.substring(1)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {skinTone&&(
                <div className="p-4 bg-slate-800/60 border border-indigo-500/20 rounded-2xl mb-4">
                  <p className="text-indigo-300 font-semibold text-sm mb-3">✨ Best for your {skinTone.tone} skin + {weather.label}:</p>
                  <div className="flex gap-2 mb-2">
                    {combinedColors.slice(0,5).map((c,i)=>(
                      <div key={i} className="flex flex-col items-center gap-1 flex-1">
                        <div className="w-full h-12 rounded-xl border-2 border-indigo-500/30 shadow-lg" style={{backgroundColor:c}} title={c} />
                        <span className="text-slate-500 text-xs font-mono">{c.substring(1)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-slate-500 text-xs">These colors complement both your skin tone and the weather</p>
                </div>
              )}

              {!skinTone&&(
                <div className="p-4 bg-slate-800/40 border border-slate-700 rounded-2xl mb-4 text-center">
                  <p className="text-slate-400 text-sm">Upload your photo to get personalized color recommendations based on your skin tone</p>
                </div>
              )}

              <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-2xl">
                <p className="text-slate-300 font-semibold text-sm mb-3">🌈 Full outfit color palette:</p>
                <div className="h-10 rounded-xl overflow-hidden flex mb-2">
                  {(skinTone?combinedColors:weather.colors).map((c,i)=>(
                    <div key={i} className="flex-1" style={{backgroundColor:c}} title={c} />
                  ))}
                </div>
                <p className="text-slate-500 text-xs">Gradient showing all recommended colors together</p>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
              <p className="text-slate-400 text-xs font-semibold mb-3">🔬 How it works</p>
              <div className="space-y-2.5">
                {[
                  ["🎨","Skin Tone Detection","Canvas API scans pixel colors, filters skin-tone range using RGB heuristics, averages to detect tone category"],
                  ["🌤️","Weather Color Matching","Rule-based matrix maps weather conditions to optimal outfit colors (light for heat, dark for cold)"],
                  ["✨","Combined Advisor","Merges skin tone best-colors with weather palette to give personalized recommendations"],
                ].map(([icon,name,desc])=>(
                  <div key={name} className="flex items-start gap-2">
                    <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>
                    <div><p className="text-white text-xs font-semibold">{name}</p><p className="text-slate-500 text-xs leading-relaxed">{desc}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TryOnPage;
