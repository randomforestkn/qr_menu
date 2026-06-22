# Restaurant QR Menu - Static HTML/CSS/JS

Απλή στατική ιστοσελίδα για ψηφιακό μενού εστιατορίου μέσω QR code.

## Δομή

```text
restaurant-qr-menu/
  index.html
  css/styles.css
  js/app.js
  data/menu.json
  data/menu.el.json
  data/menu.en.json
```

## Πώς αλλάζεις το μενού

Το μενού υποστηρίζει πολλαπλές γλώσσες με ξεχωριστό JSON αρχείο ανά γλώσσα:

```text
data/menu.el.json
data/menu.en.json
```

Η default γλώσσα είναι τα Ελληνικά (`el`). Το `data/menu.json` παραμένει ως ελληνικό fallback για compatibility.

Σε κάθε language JSON αλλάζεις:

- Όνομα εστιατορίου
- Περιγραφή
- Κατηγορίες
- Πιάτα
- Περιγραφές
- Τιμές
- Tags

## Προσθήκη νέας γλώσσας

Για να προσθέσεις νέα γλώσσα στο μέλλον:

1. Δημιούργησε νέο αρχείο, π.χ. `data/menu.fr.json`.
2. Κράτησε ακριβώς την ίδια δομή με τα υπάρχοντα JSON:
   `restaurant`, `categories`, `items`, `name`, `description`, `price`, `tags`.
3. Μετάφρασε τα ονόματα, περιγραφές, κατηγορίες και tags χωρίς να αλλάξεις τις τιμές.
4. Πρόσθεσε τη νέα γλώσσα στο `supportedLanguages` μέσα στο `js/app.js`.
5. Πρόσθεσε αντίστοιχο κουμπί στον language selector του `index.html`.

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
- Ανέβασε όλα τα static αρχεία μαζί, συμπεριλαμβανομένων όλων των `data/menu.*.json`.

### Netlify

- Build command: none
- Publish directory: project root
- Ανέβασε όλα τα static αρχεία μαζί, συμπεριλαμβανομένων όλων των `data/menu.*.json`.

### GitHub Pages

- Ανέβασε τα static αρχεία στο repository.
- Βεβαιώσου ότι όλα τα `data/menu.*.json` βρίσκονται στο repository μαζί με τα υπόλοιπα αρχεία.
- Ενεργοποίησε το GitHub Pages για το branch/folder που περιέχει το `index.html`.

## Production notes

- Το site πρέπει να ανέβει σε static hosting ή σε web server που σερβίρει τα αρχεία HTML/CSS/JS/JSON.
- Ο QR code πρέπει να δείχνει στο τελικό σταθερό URL, ώστε να μη χρειάζεται αλλαγή όταν αλλάζει το μενού.
- Ο QR code παραμένει ίδιος για όλες τις γλώσσες, γιατί ο χρήστης αλλάζει γλώσσα μέσα στην ίδια σελίδα.
- Οι αλλαγές σε πιάτα, περιγραφές, τιμές και κατηγορίες γίνονται στα αντίστοιχα `data/menu.*.json`.
- Μετά από αλλαγή σε οποιοδήποτε `data/menu.*.json` χρειάζεται redeploy ή upload του νέου αρχείου στον server.

## QR Code

Ο QR code πρέπει να δείχνει στο τελικό URL, π.χ.:

```text
https://menu.restaurant.gr
```

Αν αλλάξεις πιάτα ή τιμές στο site, ο QR code δεν χρειάζεται να αλλάξει, αρκεί το URL να παραμένει ίδιο.
