import type { ChangeEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { DashboardSnapshot } from "../engine/adapter";

const profileImageKey = "nippon-quest-profile-image-v1";
const profileNameKey = "nippon-quest-display-name-v1";
type HeaderPanel = "notifications" | "profile" | "settings" | null;

const avatarPresets = [
  { id: "kuru", label: "Kuru", color: "#D98B62", mark: "狐" },
  { id: "sakura", label: "Sakura", color: "#D98DAF", mark: "桜" },
  { id: "tsuki", label: "Tsuki", color: "#8298C4", mark: "月" },
  { id: "matcha", label: "Matcha", color: "#8FAF83", mark: "茶" },
  { id: "fuji", label: "Fuji", color: "#9C8BB8", mark: "富" },
  { id: "washi", label: "Washi", color: "#C8B991", mark: "和" },
] as const;

function presetImage(color: string, mark: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#17243B"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(#g)"/><circle cx="128" cy="128" r="94" fill="none" stroke="#F5ECDA" stroke-opacity=".5" stroke-width="3"/><text x="128" y="157" text-anchor="middle" font-family="sans-serif" font-size="100" font-weight="700" fill="#F5ECDA">${mark}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function initialsFor(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase()).join("") || "E";
}

function getCropRegion(width: number, height: number, zoom: number, x: number, y: number) {
  const size = Math.min(width, height) / zoom;
  return {
    size,
    x: (width - size) * x / 100,
    y: (height - size) * y / 100,
  };
}

export function AppHeader({ snapshot }: { snapshot: DashboardSnapshot }) {
  const [panel, setPanel] = useState<HeaderPanel>(null);
  const [profileImage, setProfileImage] = useState(() => localStorage.getItem(profileImageKey));
  const [displayName, setDisplayName] = useState(() => localStorage.getItem(profileNameKey) || "Estudiante");
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(displayName);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [cropX, setCropX] = useState(50);
  const [cropY, setCropY] = useState(50);
  const [cropZoom, setCropZoom] = useState(1);
  const [loadedPhoto, setLoadedPhoto] = useState<HTMLImageElement | null>(null);
  const [message, setMessage] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const cropPreview = useRef<HTMLCanvasElement>(null);
  const xp = snapshot.experiencePoints.toLocaleString("es-AR");

  useEffect(() => {
    setLoadedPhoto(null);
    if (!pendingPhoto) return;
    let current = true;
    const image = new Image();
    image.onload = () => { if (current) setLoadedPhoto(image); };
    image.src = pendingPhoto;
    return () => { current = false; };
  }, [pendingPhoto]);

  useEffect(() => {
    const image = loadedPhoto;
    const canvas = cropPreview.current;
    const context = canvas?.getContext("2d");
    if (!image || !canvas || !context) return;
    const region = getCropRegion(image.naturalWidth, image.naturalHeight, cropZoom, cropX, cropY);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, region.x, region.y, region.size, region.size, 0, 0, canvas.width, canvas.height);
  }, [loadedPhoto, cropZoom, cropX, cropY]);

  const choosePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Elige un archivo de imagen.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMessage("La imagen debe pesar menos de 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      setPendingPhoto(reader.result);
      setCropX(50);
      setCropY(50);
      setCropZoom(1);
      setPhotoDialogOpen(true);
      setPanel(null);
      setMessage("");
    };
    reader.onerror = () => setMessage("No se pudo abrir la imagen. Inténtalo de nuevo.");
    reader.readAsDataURL(file);
  };

  const savePhoto = () => {
    if (!pendingPhoto) return;
    const image = new Image();
    image.onload = () => {
      const region = getCropRegion(image.naturalWidth, image.naturalHeight, cropZoom, cropX, cropY);
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(image, region.x, region.y, region.size, region.size, 0, 0, 512, 512);
      const croppedImage = canvas.toDataURL("image/jpeg", 0.84);
      try {
        localStorage.setItem(profileImageKey, croppedImage);
        setProfileImage(croppedImage);
        setPendingPhoto(null);
        setPhotoDialogOpen(false);
        setMessage("");
      } catch {
        setMessage("No se pudo guardar la imagen en este dispositivo.");
      }
    };
    image.onerror = () => setMessage("No se pudo procesar la imagen. Inténtalo con otra.");
    image.src = pendingPhoto;
  };

  const removePhoto = () => {
    localStorage.removeItem(profileImageKey);
    setProfileImage(null);
    setMessage("La foto se eliminó. Se muestran tus iniciales.");
  };

  const saveName = () => {
    const nextName = nameDraft.trim();
    if (!nextName) return;
    localStorage.setItem(profileNameKey, nextName);
    setDisplayName(nextName);
    setEditingName(false);
    setMessage("");
  };

  return (
    <header className="sticky top-0 z-20 flex h-[56px] items-center justify-end border-b border-[#283957] bg-[#121D34]/95 px-3 backdrop-blur-sm md:px-5">
      <div className="relative flex items-center gap-3">
        <button type="button" aria-label="Notificaciones" aria-expanded={panel === "notifications"} onClick={() => { setMessage(""); setPanel(panel === "notifications" ? null : "notifications"); }} className="relative grid size-9 place-items-center rounded-full text-[#D5DDED] transition-colors hover:bg-[#263858] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>
        </button>
        <div aria-label={`${snapshot.rankLabel}, ${xp} XP`} className="flex h-[38px] w-[108px] flex-col justify-center rounded-full border border-[#435576] bg-[#1D2B45] px-2.5 sm:w-auto sm:px-3">
          <span className="whitespace-nowrap text-[9px] font-semibold leading-[13px] sm:text-[11px]">{snapshot.rankLabel} - {xp} XP</span>
          <span className="mt-1 block h-1 w-[78px] overflow-hidden rounded-full bg-[#344664]"><span className="block h-full rounded-full bg-[#EDA9C1]" style={{ width: `${snapshot.nextRankProgress}%` }} /></span>
        </div>
        <button type="button" aria-label={`Perfil de ${displayName}`} aria-expanded={panel === "profile"} onClick={() => { setMessage(""); setPanel(panel === "profile" ? null : "profile"); }} className="grid size-10 place-items-center overflow-hidden rounded-full border border-[#435576] bg-[#263858] text-sm font-semibold text-[#F7F1F5] transition-colors hover:border-[#EDA9C1] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]">
          {profileImage ? <img src={profileImage} alt="" className="size-full object-cover" /> : initialsFor(displayName)}
        </button>
        {panel && <div className="absolute right-0 top-[48px] z-40 w-[min(300px,calc(100vw-24px))] rounded-xl border border-[#344664] bg-[#17243B] p-4 text-sm text-[#D7E0EF] shadow-xl">
          {panel === "notifications" ? <p className="leading-5">Las notificaciones estarán disponibles próximamente.</p> : panel === "settings" ? <div><h2 className="font-semibold text-[#F7F1F5]">Ajustes</h2><p className="mt-2 text-xs leading-5 text-[#B8C5D9]">Los ajustes estarán disponibles próximamente.</p><button type="button" onClick={() => setPanel("profile")} className="mt-3 text-xs font-medium text-[#EDA9C1]">Volver al perfil</button></div> : <>
            <div className="flex items-center gap-3 border-b border-[#344664] pb-3">
              <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-[#435576] bg-[#263858] font-semibold">{profileImage ? <img src={profileImage} alt="" className="size-full object-cover" /> : initialsFor(displayName)}</div>
              <div className="min-w-0"><p className="text-[10px] uppercase tracking-[0.12em] text-[#9EACC4]">Perfil de estudiante</p><p className="truncate font-semibold text-[#F7F1F5]">{displayName}</p></div>
            </div>
            <div className="mt-3 grid gap-1">
              <button type="button" onClick={() => { setPendingPhoto(presetImage(avatarPresets[0].color, avatarPresets[0].mark)); setCropX(50); setCropY(50); setCropZoom(1); setPhotoDialogOpen(true); setPanel(null); }} className="rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#263858]">Elegir avatar predeterminado</button>
              <button type="button" onClick={() => fileInput.current?.click()} className="rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#263858]">Subir una foto</button>
              {profileImage && <button type="button" onClick={removePhoto} className="rounded-md px-2.5 py-2 text-left text-[13px] text-[#D7B5C0] hover:bg-[#263858]">Volver al avatar predeterminado</button>}
              <input ref={fileInput} type="file" accept="image/*" onChange={choosePhoto} className="sr-only" aria-label="Subir foto de perfil" />
              {editingName ? <form onSubmit={(event) => { event.preventDefault(); saveName(); }} className="mt-1 grid gap-2 rounded-md border border-[#344664] p-2">
                <label htmlFor="profile-name" className="text-xs text-[#B8C5D9]">Nombre visible</label>
                <input id="profile-name" value={nameDraft} onChange={(event) => setNameDraft(event.currentTarget.value)} maxLength={48} autoFocus className="rounded-md border border-[#435576] bg-[#101B31] px-2.5 py-2 text-sm text-[#F7F1F5] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]" />
                <div className="flex justify-end gap-2"><button type="button" onClick={() => { setNameDraft(displayName); setEditingName(false); }} className="rounded-md px-2 py-1 text-xs hover:bg-[#263858]">Cancelar</button><button type="submit" className="rounded-md bg-[#EDA9C1] px-2.5 py-1 text-xs font-semibold text-[#172039]">Guardar</button></div>
              </form> : <button type="button" onClick={() => { setNameDraft(displayName); setEditingName(true); }} className="rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#263858]">Editar nombre</button>}
              <button type="button" onClick={() => setPanel("settings")} className="rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-[#263858]">Ajustes</button>
            </div>
            {message && <p role="status" className="mt-2 text-xs leading-4 text-[#EDA9C1]">{message}</p>}
          </>}
        </div>}
      </div>
      {photoDialogOpen && pendingPhoto && <div className="fixed inset-0 z-[70] grid place-items-center bg-[#080F1D]/80 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setPhotoDialogOpen(false); setPendingPhoto(null); } }}>
        <section role="dialog" aria-modal="true" aria-labelledby="photo-dialog-title" className="w-full max-w-[390px] rounded-xl border border-[#344664] bg-[#17243B] p-5 shadow-2xl">
          <div className="flex items-start justify-between gap-4"><div><h2 id="photo-dialog-title" className="text-lg font-semibold text-[#F7F1F5]">Elegir avatar</h2><p className="mt-1 text-sm leading-5 text-[#B8C5D9]">Elegí un diseño o ajustá tu propia imagen. Guardá cuando la vista previa esté lista.</p></div><button type="button" aria-label="Cancelar" onClick={() => { setPhotoDialogOpen(false); setPendingPhoto(null); }} className="grid size-8 shrink-0 place-items-center rounded-md text-[#C0CCE0] hover:bg-[#263858]">×</button></div>
          <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Avatares predeterminados">
            {avatarPresets.map((preset) => <button key={preset.id} type="button" onClick={() => { setPendingPhoto(presetImage(preset.color, preset.mark)); setCropX(50); setCropY(50); setCropZoom(1); }} className="grid justify-items-center gap-1 rounded-lg border border-[#435576] bg-[#101B31] p-2 text-xs hover:border-[#EDA9C1] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]">
              <img src={presetImage(preset.color, preset.mark)} alt="" className="size-12 rounded-full" /><span>{preset.label}</span>
            </button>)}
          </div>
          <div className="my-5 flex justify-center"><div className="size-36 overflow-hidden rounded-full border-2 border-[#EDA9C1] bg-[#101B31]"><canvas ref={cropPreview} width={288} height={288} role="img" aria-label="Vista previa del recorte circular" className="size-full object-cover" /></div></div>
          <label className="grid gap-1.5 text-xs text-[#D7E0EF]">Zoom <input type="range" min="1" max="3" step="0.05" value={cropZoom} onChange={(event) => setCropZoom(Number(event.currentTarget.value))} className="accent-[#EDA9C1]" /></label>
          <label className="mt-3 grid gap-1.5 text-xs text-[#D7E0EF]">Horizontal <input type="range" min="0" max="100" value={cropX} onChange={(event) => setCropX(Number(event.currentTarget.value))} className="accent-[#EDA9C1]" /></label>
          <label className="mt-3 grid gap-1.5 text-xs text-[#D7E0EF]">Vertical <input type="range" min="0" max="100" value={cropY} onChange={(event) => setCropY(Number(event.currentTarget.value))} className="accent-[#EDA9C1]" /></label>
          <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => { setPhotoDialogOpen(false); setPendingPhoto(null); }} className="rounded-md px-3 py-2 text-sm hover:bg-[#263858]">Cancelar</button><button type="button" onClick={savePhoto} className="rounded-md bg-[#EDA9C1] px-4 py-2 text-sm font-semibold text-[#172039] hover:bg-[#F4BED0]">Guardar avatar</button></div>
        </section>
      </div>}
    </header>
  );
}