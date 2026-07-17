# Mobil PWA – használat és publikálás

Az offline mobilcsomag a `pwa/` könyvtárban található. A csomag tartalmazza a közérthető bemutatót, a teljes projekt-dokumentáció mobilbarát HTML-változatát, a keresőt, az alkalmazásikont és az offline gyorsítótárat.

## Helyi ellenőrzés

A PWA-t HTTP-kiszolgálón keresztül kell megnyitni; közvetlen `file://` megnyitásnál a telepítés és a service worker nem működik.

```powershell
python -m http.server 8080 --directory pwa
```

Ezután: `http://localhost:8080/`

## Távoli használat

A `pwa/` könyvtár teljes tartalmát változtatás nélkül kell feltölteni bármely HTTPS-képes statikus webtárhelyre. Fontos, hogy a fájlstruktúra megmaradjon.

Az első online megnyitás után:

- Android: böngészőmenü → **Alkalmazás telepítése** vagy az oldalon a **Telepítés** gomb.
- iPhone/iPad: Megosztás → **Főképernyőhöz adás** → **Megnyitás webalkalmazásként**.

Telepítés után a teljes dokumentáció és a kereső internet nélkül is használható. A külső webcímek természetesen csak aktív internetkapcsolattal nyílnak meg.

## Újragenerálás

A projekt Markdown-dokumentumainak módosítása után a PWA HTML-oldalai és a gyorsítótár-lista újragenerálható:

```powershell
node tools/build-pwa.mjs
```

