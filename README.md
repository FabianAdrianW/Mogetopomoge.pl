# mogetopomoge.pl

Lead page Adriana Fabiana Wojtasika: darmowe strony, aplikacje, programy i automatyzacje dla firm z okolic wschodniego Wrocławia (jeden projekt w miesiącu).

## Struktura

- `index.html`, `realizacje/index.html`: gotowe strony (generowane, nie edytuj ręcznie)
- `style.css`, `site.js`: wspólny wygląd i skrypt obu stron
- `src/head.html`, `src/body.html`, `src/realizacje.html`, `src/_nav.html`, `src/_footer.html`, `src/_svg.html`: źródła
- `src/projekty.py`: wszystkie realizacje (opisy case'ów, statusy, linki do podglądu); pole `home` wybiera 5 na stronę główną
- `img/`: zrzuty stron (`<klucz>.webp` pierwszy ekran, `<klucz>-cala.webp` cała strona)
- po każdej zmianie: `python build.py`

## Wdrożenie

Strona stoi na Netlify (projekt `mogetopomoge`). Formularz działa przez Netlify Forms (`name="kontakt"`); zgłoszenia widać w panelu Netlify: Forms → kontakt. Powiadomienie e-mail ustawia się raz: Forms → Form notifications → Add notification → Email.

Na innych hostingach (np. GitHub Pages) formularz wysyła przez FormSubmit na adres z `FORM_EMAIL` w `src/body.html`.

## Kolejka darmowych projektów

W `src/body.html` zmień `FREE_TAKEN_UNTIL`:
- `-1`: bieżący miesiąc wolny
- `0`: bieżący miesiąc zajęty, następny wolny
- `1`: bieżący i następny zajęte

Miesiące liczą się automatycznie z daty.
