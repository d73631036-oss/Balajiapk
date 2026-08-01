# APK banane ka tareeka — sirf Android phone se (koi PC/laptop nahi chahiye)

Idea simple hai: build ka bhaari kaam (Android Studio/SDK) hum apne phone par
nahi, balki **GitHub ke free cloud servers** par karvayenge. Aapko sirf
project GitHub par daalna hai aur "Run" dabana hai — APK khud-ba-khud ban
kar download ke liye taiyar ho jayega.

Sab kuch phone ke Chrome/browser se hoga. Best experience ke liye browser
me "Desktop site" mode on kar lena (⋮ menu → Desktop site) — GitHub ki
website mobile view me thoda restricted hoti hai.

## Step 1 — GitHub account banao

1. https://github.com par jao → **Sign up** (agar account nahi hai).
2. Free account kaafi hai.

## Step 2 — Naya (empty) repository banao

1. Login karke, top-right **+** icon → **New repository**.
2. Naam do: `balaji-hrms`
3. **Private** select karo (kyunki isme aapki Supabase key jaayegi — private
   rakhna safe hai).
4. "Create repository" dabao. Ye khaali repo ban jayega.

## Step 3 — Sab files upload karo

Sabse aasan tareeka: repo page par **"uploading an existing file"** link
(ya "Add file → Upload files" button) dabao.

1. Iss zip (`balaji-hrms-supabase.zip`) ko phone ke File Manager se pehle
   **unzip/extract** kar lo (koi bhi "Extract"/"Unzip" app ya built-in
   file manager ka option use kar sakte ho).
2. GitHub ke upload page par jaake, apne file manager se `balaji-hrms`
   folder ke andar ki **saari files aur folders (src, .github waghera
   sab) select karke** upload kar do. (Agar upload page pura folder
   accept na kare, to andar ki cheezein ek-ek karke bhi upload kar sakte
   ho — bas final structure same rehna chahiye jaisa zip me tha.)
3. Neeche "Commit changes" dabao.

**Tip:** Agar folder-upload phone browser me dikkat de (kuch Android
browsers me folder select nahi hota, sirf individual files), to GitHub
**Codespaces** use karna sabse aasan rahega:
- Repo page par green **"Code"** button → **"Codespaces"** tab →
  **"Create codespace on main"**.
- Ye ek pura VS Code browser me khol dega (thoda time lagega load hone
  me).
- Left side "Explorer" panel me right-click → **"Upload..."** — ab yahan
  se apne phone storage se saari files/folders ek saath select karke
  upload kar sakte ho, chahe kitni bhi nested ho.
- Upload hone ke baad, left side "Source Control" icon (teen dots wali
  branch shape) → message likho ("initial upload") → **Commit** →
  **Sync Changes** (ye push kar dega GitHub par). Sab kuch tap-tap se,
  koi typing command ki zarurat nahi.

## Step 4 — Supabase secrets add karo

1. Repo ke andar → **Settings** tab → left side **Secrets and variables**
   → **Actions**.
2. **New repository secret** → do secrets banao:
   - Name: `VITE_SUPABASE_URL` → Value: `https://gdxxwplmxpqwgnekmndi.supabase.co`
   - Name: `VITE_SUPABASE_ANON_KEY` → Value: (aapki di hui anon key)

Ye zaroori hai kyunki `.env` file security ki wajah se GitHub par upload
nahi hoti — build ke waqt ye secrets use hoke automatically `.env` ban
jayegi (workflow file me ye already likha hai).

## Step 5 — Build chalao

1. Repo ke top par **"Actions"** tab par jao.
2. Left side "Build Android APK" workflow dikhega — usko click karo.
3. Right side **"Run workflow"** button dabao → phir se **"Run workflow"**
   (confirm) dabao.
4. Ek build shuru ho jayegi — status "yellow dot (running)" se
   "green tick (done)" hone tak **5–10 minute** lagenge. Page refresh
   karte rehna.

## Step 6 — APK download karo

1. Build complete hone par, usी run ke page ke neeche **"Artifacts"**
   section me `balaji-hrms-apk` naam ki file dikhegi — usपर tap karo,
   ye ek `.zip` download hoga (GitHub artifacts hamesha zip me aate hain).
2. Phone ke Downloads folder me jaake ye zip **extract** karo — andar
   `app-debug.apk` milega.
3. Us `.apk` file par tap karo → agar Android puche "Install unknown
   apps" ki permission, to allow kar do → **Install**.
4. App khul jayega — "Balaji HRMS" naam se, apne Supabase data ke saath
   connected.

## Zaroori baatein

- Ye ek **debug APK** hai (testing/internal use ke liye bilkul sahi) —
  Play Store par publish karne layak "release" build nahi hai. Internal
  team ke use ke liye ye kaafi hai.
- Har baar jab code me kuch change karoge, upar wale Step 3 (upload) aur
  Step 5 (Run workflow) dobara karne honge — naya APK ban jayega.
- Marketing employee ko naya APK install karte waqt **location permission
  me "Allow all the time" select karna zaroori hai**, warna background
  tracking kaam nahi karegi.
