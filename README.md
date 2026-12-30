# Pălmuța · Hanul lui Purcar

Site-ul PLM Studios și distribuția PLM Launcher pentru Windows 64-bit.

## Publicare

Rulează `npm run build` cu Node 18 sau o versiune mai nouă. Cloudflare servește directorul `dist`. Încarcă împreună executabilul și catalogul semnat. Compilarea verifică dimensiunea și amprenta fișierului.

## Actualizări

Aplicația citește `/launcher/catalog.json` la pornire și la fiecare cinci minute. Un joc cu `available` dezactivat apare în launcher cu mesajul „În curând”. Pachetele de joc se distribuie separat la lansare și nu fac parte din site.
