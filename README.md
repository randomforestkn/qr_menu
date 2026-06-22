# Restaurant QR Menu - Static HTML/CSS/JS

Απλή στατική ιστοσελίδα για ψηφιακό μενού εστιατορίου μέσω QR code.

## Δομή

```text
restaurant-qr-menu/
  index.html
  css/styles.css
  js/app.js
  data/menu.json
```

## Πώς αλλάζεις το μενού

Άνοιξε το αρχείο:

```text
data/menu.json
```

Εκεί αλλάζεις:

- Όνομα εστιατορίου
- Περιγραφή
- Κατηγορίες
- Πιάτα
- Περιγραφές
- Τιμές
- Tags

## Local preview

Επειδή το project φορτώνει JSON με `fetch`, πρέπει να τρέξει μέσα από μικρό local server.

Με Python:

```bash
cd restaurant-qr-menu
python3 -m http.server 8080
```

Μετά άνοιξε:

```text
http://localhost:8080
```

## Deploy

Μπορεί να ανέβει ως static site σε:

- GitHub Pages
- Cloudflare Pages
- Netlify
- Vercel
- απλό shared hosting
- VPS με nginx/apache

### Cloudflare Pages

- Build command: none
- Publish directory: project root
- Ανέβασε όλα τα static αρχεία μαζί, συμπεριλαμβανομένου του `data/menu.json`.

### Netlify

- Build command: none
- Publish directory: project root
- Ανέβασε όλα τα static αρχεία μαζί, συμπεριλαμβανομένου του `data/menu.json`.

### GitHub Pages

- Ανέβασε τα static αρχεία στο repository.
- Βεβαιώσου ότι το `data/menu.json` βρίσκεται στο repository μαζί με τα υπόλοιπα αρχεία.
- Ενεργοποίησε το GitHub Pages για το branch/folder που περιέχει το `index.html`.

## Production notes

- Το site πρέπει να ανέβει σε static hosting ή σε web server που σερβίρει τα αρχεία HTML/CSS/JS/JSON.
- Ο QR code πρέπει να δείχνει στο τελικό σταθερό URL, ώστε να μη χρειάζεται αλλαγή όταν αλλάζει το μενού.
- Οι αλλαγές σε πιάτα, περιγραφές, τιμές και κατηγορίες γίνονται από το `data/menu.json`.
- Μετά από αλλαγή στο `data/menu.json` χρειάζεται redeploy ή upload του νέου αρχείου στον server.

## QR Code

Ο QR code πρέπει να δείχνει στο τελικό URL, π.χ.:

```text
https://menu.restaurant.gr
```

Αν αλλάξεις πιάτα ή τιμές στο site, ο QR code δεν χρειάζεται να αλλάξει, αρκεί το URL να παραμένει ίδιο.
