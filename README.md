# Inside Economies — Business Context Assistant
Finalni paket: backend (čuva API ključ sigurno) + frontend (chat widget).

## ŠTA JE OVO
- `server.js` — backend server (Node.js). Prima pitanja, poziva Claude AI, koristi alate (tools) za tačne brojeve, čuva mišljenja.
- `countries.js` — baza podataka o zemljama. OVO ažuriraš kad dodaješ nove zemlje ili podatke.
- `public/index.html` — chat widget koji korisnici vide i koriste.
- `opinions.json` — automatski se kreira, tu se čuvaju sačuvana mišljenja.

---

## KORAK 1 — Napravi Anthropic API ključ (5 min)

1. Idi na **console.anthropic.com** i napravi nalog (treba kartica za naplatu po korištenju — jeftino je, par centi po pitanju)
2. Klikni **API Keys** → **Create Key**
3. Kopiraj ključ (počinje sa `sk-ant-...`) — trebaš ga u Koraku 2

---

## KORAK 2 — Deploy backend na Railway (besplatno za početak, ~10 min)

1. Idi na **railway.app**, napravi nalog (može preko GitHub-a)
2. Klikni **New Project** → **Deploy from local folder** (ili: napravi GitHub repo od ovog foldera i izaberi "Deploy from GitHub")
   - Najlakše: instaliraj Railway CLI ili samo prevuci/upload-uj ovaj folder ako platforma to nudi, ili zamoli bilo kog freelancera za 15 minuta da to uradi — ovo je doslovno jedini korak gdje "tehnička" osoba pomaže ako zapneš
3. U Railway projektu idi na **Variables** i dodaj:
   - `ANTHROPIC_API_KEY` = (ključ iz koraka 1)
4. Railway će ti dati URL tipa: `https://inside-economies-agent-production.up.railway.app`
5. Otvori taj URL u browseru — trebalo bi da vidiš chat widget i da radi

---

## KORAK 3 — Dodaj na insideeconomies.de (WordPress, 5 min)

Imaš admin pristup, pa:

1. Otvori stranicu gdje želiš agent (npr. novu stranicu "AI Assistant" ili na svaki profil zemlje)
2. Dodaj **Custom HTML blok** (u WordPress editoru: "+" → traži "Custom HTML")
3. Zalijepi ovaj kod (zamijeni URL sa svojim Railway URL-om iz Koraka 2):

```html
<iframe
  src="https://TVOJ-RAILWAY-URL.up.railway.app"
  style="width:100%; height:700px; border:none; border-radius:6px;"
  title="Inside Economies Assistant">
</iframe>
```

4. Objavi stranicu — gotovo.

---

## KAKO DODATI NOVU ZEMLJU ILI PODATKE

Otvori `countries.js`, kopiraj blok za neku postojeću zemlju, promijeni brojeve. Ne treba dirati `server.js` — agent automatski "vidi" sve što je u `countries.js`.

**Bitno za kalkulator plaće:** dok god `income_tax.available` piše `false`, agent NEĆE računati platu nego će reći da podaci nedostaju — ovo je namjerno, da se izbjegnu pogrešni brojevi. Kad nabaviš prave poreske razrede za neku zemlju, javi mi pa ću ubaciti pravu formulu.

---

## ŠTA AKO ZAPNEŠ NA KORAKU 2 (deploy)

Ovo je jedini korak koji realno može tražiti "tehničku" osobu na 15-30 min — ako odmah zapneš, pošalji ovaj cijeli folder freelanceru sa porukom:

> "Treba mi ovaj Node.js Express projekat deploy-ovan na Railway ili Vercel, sa ANTHROPIC_API_KEY kao environment varijablom. To je sve."

To je jasan, mali zadatak — ne treba im objašnjavati AI logiku, sve je već napisano.
