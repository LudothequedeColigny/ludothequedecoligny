/* global __VERSION_SITE__ */
import { useEffect, useState } from 'react'
import { Download, RefreshCw, X } from 'lucide-react'
import { siteAChange, appliPerimee, versionAppliMemorisee, ADRESSE_APK } from '../../services/miseAJour'

// Numéro de la publication dont vient cette page (écrit par vite.config.ts)
const VERSION_PAGE = typeof __VERSION_SITE__ !== 'undefined' ? __VERSION_SITE__ : 'dev'
const INTERVALLE = 10 * 60 * 1000 // vérification toutes les 10 minutes, et à chaque retour sur l'application

/**
 * Bandeau en bas de l'espace de gestion :
 * - « Nouvelle version du site » quand une publication a eu lieu depuis l'ouverture de la page ;
 * - sinon « Nouvelle version de l'application » dans une application Android dépassée.
 * Règles dans services/miseAJour.js.
 */
export default function BandeauMiseAJour() {
  const [siteNouveau, setSiteNouveau] = useState(false)
  const [appliAncienne] = useState(() => appliPerimee(versionAppliMemorisee()))
  const [ferme, setFerme] = useState(false)

  useEffect(() => {
    if (VERSION_PAGE === 'dev') return undefined
    let actif = true
    const verifier = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const reponse = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
        if (!reponse.ok) return
        const { version } = await reponse.json()
        if (actif && siteAChange(VERSION_PAGE, version)) setSiteNouveau(true)
      } catch { /* hors connexion : on réessaiera */ }
    }
    verifier()
    const minuterie = setInterval(verifier, INTERVALLE)
    document.addEventListener('visibilitychange', verifier)
    return () => {
      actif = false
      clearInterval(minuterie)
      document.removeEventListener('visibilitychange', verifier)
    }
  }, [])

  if (ferme || (!siteNouveau && !appliAncienne)) return null

  const site = siteNouveau
  return (
    <div className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-[520px] items-center gap-3 rounded-[20px] border-2 border-[#0f172a] bg-white p-3 pl-4 shadow-[4px_4px_0_#e38154] md:bottom-5">
      <div className="min-w-0 flex-1">
        <p className="font-display text-[15px] font-extrabold leading-tight tracking-[-0.02em] text-[#0f172a]">
          {site ? 'Nouvelle version du site' : "Nouvelle version de l'application"}
        </p>
        <p className="mt-0.5 text-[12px] font-medium leading-snug text-slate-500">
          {site
            ? 'Rechargez pour en profiter.'
            : "Téléchargez-la puis installez-la par-dessus l'ancienne."}
        </p>
      </div>
      {site ? (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="flex shrink-0 items-center gap-2 rounded-[14px] border-2 border-[#0f172a] bg-[#e38154] px-3.5 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#0f172a] transition-[transform,box-shadow] duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#0f172a]"
        >
          <RefreshCw size={14} /> Mettre à jour
        </button>
      ) : (
        <a
          href={ADRESSE_APK}
          download="ludotheque-coligny.apk"
          onClick={() => setFerme(true)}
          className="flex shrink-0 items-center gap-2 rounded-[14px] border-2 border-[#0f172a] bg-[#e38154] px-3.5 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white shadow-[3px_3px_0_#0f172a] transition-[transform,box-shadow] duration-200 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#0f172a]"
        >
          <Download size={14} /> Télécharger
        </a>
      )}
      <button
        type="button"
        onClick={() => setFerme(true)}
        aria-label="Plus tard"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-[#0f172a]"
      >
        <X size={16} />
      </button>
    </div>
  )
}
