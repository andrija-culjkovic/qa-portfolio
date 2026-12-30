# Prvi QA test za deset minuta

QA znači da proveravaš da li se sajt ponaša kako korisnik očekuje. Za početak izaberi jednu radnju, napiši šta očekuješ pre testa, pa zabeleži šta se stvarno desilo.

## Probaj prvo Atelje

1. Otvori svoj sajt na telefonu i pritisni dugme za meni.
2. Izaberi Galerija. Očekuješ da se meni zatvori i da naslov galerije bude vidljiv.
3. Zapiši model telefona, pregledač i ishod. Ako se naslov ne vidi, ponovi postupak i sačuvaj snimak ekrana.
4. Otvori [spisak provera](atelje/README.md). Ovo je slučaj M02. Ako ga nisi probao, ostavi oznaku Pending.

## Pokreni automatske provere

Potrebni su Git i Node.js 24. U novom praznom folderu otvori terminal. Kopiraj komande iz prvog bloka u [README](README.md). One preuzimaju zasebne kopije projekata. Ako već imaš kopije sa svojim izmenama, ostavi ih na miru.

Za samo jedan sajt iz foldera qa-portfolio pokreni jednu od komandi.

~~~sh
node atelje/tests/checks.cjs ../FirstWebExam
node shop/checks.cjs ../Introduction-to-Databases-Project --strict
~~~

PASS znači da je provera prošla. FAIL znači da treba uporediti dobijeni i očekivani rezultat. Za DB01 je neuspeh očekivan u pregledanoj verziji. Test čita tekst SQL datoteke i pravi privremeni model u memoriji. Ne pokreće originalnu skriptu.

## Kako da razumeš DB01

Pogledaj redove 39, 63 i 89 u SQLkodSaInsertom.sql. Kočnice istog imena imaju različite cene za različite automobile. Red 184 koristi samo naziv dela. Zato se uz Nissan u modelu pojavljuje i cena za Mitsubishi. U [izveštaju](shop/README.md) možeš da vidiš kako se rezultat menja kada dodaš cenu i kategoriju.

Kad ovo sam ponoviš, na razgovoru objasni šta si proveravao, šta si očekivao i šta si dobio. Reci da je za potvrdu u samoj prodavnici još potrebno pokrenuti PHP i bazu. Provere u pregledaču i Postmanu vodi posebno.

## Šta je Postman

Postman šalje zahtev i prikazuje odgovor servera. Pokreni lokalni server iz uputstva za Atelje. U Postmanu izaberi Import, zatim atelje/Atelje.postman_collection.json. Pokreni prvi GET zahtev. Kod 200 znači da je stranica dostupna. Test dodatno proverava da je odgovor HTML i da u njemu piše ime ateljea.
