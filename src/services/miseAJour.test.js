import { test } from 'node:test'
import assert from 'node:assert/strict'
import { versionAppli, appliPerimee, siteAChange, sansParametreAppli, VERSION_APPLI_ANDROID } from './miseAJour.js'

test("version de l'application : lue dans le paramètre appli", () => {
  assert.equal(versionAppli({ search: '?appli=3' }), 3)
  assert.equal(versionAppli({ search: '?x=1&appli=12' }), 12)
})

test("version de l'application : anciennes versions reconnues à leur provenance", () => {
  assert.equal(versionAppli({ referrer: 'android-app://fr.ludothequedecoligny.gestion/' }), 2)
  assert.equal(versionAppli({ search: '?appli=4', referrer: 'android-app://fr.ludothequedecoligny.gestion/' }), 4)
})

test("pas l'application : navigateur, autre application, paramètre invalide", () => {
  assert.equal(versionAppli({}), null)
  assert.equal(versionAppli({ referrer: 'https://www.google.com/' }), null)
  assert.equal(versionAppli({ referrer: 'android-app://com.google.android.gm/' }), null)
  assert.equal(versionAppli({ search: '?appli=abc' }), null)
  assert.equal(versionAppli({ search: '?appli=0' }), null)
})

test('application périmée seulement si plus ancienne que la dernière', () => {
  assert.equal(appliPerimee(2), true)
  assert.equal(appliPerimee(VERSION_APPLI_ANDROID), false)
  assert.equal(appliPerimee(VERSION_APPLI_ANDROID + 1), false)
  assert.equal(appliPerimee(null), false)
})

test('site changé seulement si les deux numéros sont connus et différents', () => {
  assert.equal(siteAChange('abc', 'def'), true)
  assert.equal(siteAChange('abc', 'abc'), false)
  assert.equal(siteAChange('abc', null), false)
  assert.equal(siteAChange('', 'def'), false)
  assert.equal(siteAChange('dev', 'def'), false)
})

test("le paramètre appli est retiré de l'adresse, le reste gardé", () => {
  assert.equal(sansParametreAppli('https://x.fr/admin?appli=3'), '/admin')
  assert.equal(sansParametreAppli('https://x.fr/admin?a=1&appli=3#h'), '/admin?a=1#h')
  assert.equal(sansParametreAppli('https://x.fr/admin'), null)
})
