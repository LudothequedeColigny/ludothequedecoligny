/**
 * Bandeaux de mise à jour de l'espace de gestion (testé par `npm test`).
 *
 * 1. Site : chaque publication écrit /version.json (numéro de la publication, voir
 *    vite.config.ts). Une page ouverte avant la publication voit un numéro différent du
 *    sien et propose de recharger.
 * 2. Application Android : elle ouvre /admin?appli=<numéro de version>. Les versions 1 et 2
 *    ne transmettaient pas ce numéro : on les reconnaît à leur provenance
 *    (android-app://<paquet>), que Chrome indique au lancement de l'application.
 *    Quand l'application est refaite, augmenter VERSION_APPLI_ANDROID en même temps
 *    que "appVersionCode" (Bureau/PERSO/Ludothèque/Application Android/LISEZMOI.txt).
 */

export const VERSION_APPLI_ANDROID = 3
export const PAQUET_APPLI = 'fr.ludothequedecoligny.gestion'
export const ADRESSE_APK = '/app/ludotheque-coligny.apk'

const CLE_APPLI = 'version-appli-android'

/** Version de l'application Android qui a ouvert la page, ou null si ce n'est pas elle. */
export function versionAppli({ search = '', referrer = '' } = {}) {
  const parametre = new URLSearchParams(search).get('appli')
  const numero = Number.parseInt(parametre ?? '', 10)
  if (Number.isInteger(numero) && numero > 0) return numero
  if (referrer.startsWith(`android-app://${PAQUET_APPLI}`)) return 2
  return null
}

export const appliPerimee = version => Number.isInteger(version) && version < VERSION_APPLI_ANDROID

export const siteAChange = (versionPage, versionEnLigne) =>
  Boolean(versionPage) && Boolean(versionEnLigne) && versionPage !== 'dev' && versionPage !== versionEnLigne

/** Adresse sans le paramètre « appli » (pour ne pas le laisser dans la barre d'adresse). */
export function sansParametreAppli(href) {
  const url = new URL(href)
  if (!url.searchParams.has('appli')) return null
  url.searchParams.delete('appli')
  return url.pathname + url.search + url.hash
}

/**
 * À appeler au démarrage : retient pour cet onglet que la page a été ouverte par
 * l'application. sessionStorage, pas localStorage : Chrome partage son stockage entre
 * l'application et le navigateur, le bandeau ne doit pas apparaître dans un onglet ordinaire.
 */
export function memoriserAppli() {
  try {
    const version = versionAppli({ search: window.location.search, referrer: document.referrer })
    if (version) sessionStorage.setItem(CLE_APPLI, String(version))
    const propre = sansParametreAppli(window.location.href)
    if (propre) window.history.replaceState(window.history.state, '', propre)
  } catch { /* stockage indisponible : pas de bandeau d'application */ }
}

export function versionAppliMemorisee() {
  try {
    const numero = Number.parseInt(sessionStorage.getItem(CLE_APPLI) ?? '', 10)
    return Number.isInteger(numero) ? numero : null
  } catch {
    return null
  }
}
