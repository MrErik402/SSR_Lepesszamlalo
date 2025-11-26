# SSR Lépésszámláló Alkalmazás

Ez egy Server-Side Rendering (SSR) alapú webalkalmazás, amely lehetővé teszi a felhasználók számára a napi lépésszámaik nyomon követését, statisztikák megtekintését és célok elérését. Az alkalmazás Node.js környezetben fut, Express keretrendszert és MySQL adatbázist használ.

## 🚀 Funkciók

### Felhasználóknak
*   **Regisztráció és Bejelentkezés:** Biztonságos fiókkezelés.
*   **Lépések naplózása:** Napi lépésszámok rögzítése és módosítása.
*   **Statisztikák:** Napi, heti összesítések, átlagok és grafikonos megjelenítés.
*   **Profilkezelés:** Felhasználónév, email és jelszó módosítása.
*   **Jelszó visszaállítás:** Elfelejtett jelszó esetén email alapú visszaállítás (szimulált).

### Adminisztrátoroknak
*   **Irányítópult (Dashboard):** Áttekintés a rendszer statisztikáiról (összes felhasználó, összes lépés).
*   **Felhasználók kezelése:** Felhasználók listázása, részletes adatok megtekintése, kitiltás/feloldás.
*   **Lépések kezelése:** Bármely felhasználó lépésadatainak megtekintése és szerkesztése.

## 🛠️ Technológiák

*   **Backend:** Node.js, Express.js
*   **Adatbázis:** MySQL
*   **Frontend:** EJS (Embedded JavaScript templates), Bootstrap 5, Chart.js
*   **Egyéb:** `bcrypt` (jelszó titkosítás), `nodemailer` (email küldés), `dotenv` (környezeti változók).

## 📂 Projekt Szerkezet

```text
SSR_Lepesszamlalo/
├── assets/             # Statikus fájlok (képek, scriptek, stílusok)
├── config/             # Konfigurációs fájlok (pl. adatbázis kapcsolat)
├── controllers/        # Üzleti logika (kérések feldolgozása)
├── email_template/     # Email sablonok (EJS formátumban)
├── logs/               # Szerver és hiba naplók
├── middleware/         # Express middleware-ek (pl. auth, admin jogosultság)
├── models/             # Adatbázis modellek és lekérdezések
├── routes/             # Útvonalak (API végpontok definíciói)
├── utils/              # Segédfüggvények (pl. logger, email küldő)
├── views/              # HTML sablonok (EJS) a felülethez
├── database.sql        # Adatbázis séma (táblák létrehozása)
├── seed.js             # Adatbázis feltöltése tesztadatokkal
├── server.js           # Az alkalmazás belépési pontja
└── ...
```

### Kulcsfontosságú fájlok leírása

*   **`server.js`**: A szerver indítása, middleware-ek beállítása, útvonalak csatolása.
*   **`seed.js`**: Inicializálja az adatbázis táblákat és feltölti őket tesztadatokkal (Admin, Teszt felhasználó + 30 véletlenszerű felhasználó lépésadatokkal).
*   **`config/database.js`**: Kezeli a MySQL adatbázis kapcsolatot pool segítségével.
*   **`debug_email.js`**: Segédszkript az email küldési beállítások tesztelésére.
*   **`update_db_ban.js`**: Adatbázis migrációs szkript (ban funkció hozzáadása).
*   **`update_db_reset.js`**: Adatbázis migrációs szkript (jelszó visszaállítás mezők hozzáadása).

## ⚙️ Telepítés és Futtatás

1.  **Előfeltételek:**
    *   Node.js és npm telepítése.
    *   MySQL szerver futtatása.

2.  **Adatbázis létrehozása:**
    *   Hozz létre egy `ssr_lepesszamlalo` nevű adatbázist a MySQL-ben (vagy használd a `database.sql` fájlt).

3.  **Környezeti változók beállítása:**
    *   Nevezd át a `.env copy` fájlt `.env`-re.
    *   Töltsd ki a megfelelő adatokkal:
        ```env
        DB_HOST=localhost
        DB_USER=root
        DB_PASSWORD=
        DB_NAME=ssr_lepesszamlalo
        PORT=3000
        EMAIL_USER=email@cim.com
        EMAIL_PASS=jelszo
        ```

4.  **Függőségek telepítése:**
    ```bash
    npm install
    ```

5.  **Adatbázis feltöltése (Seeding):**
    *   Ez a parancs létrehozza a táblákat és feltölti sok tesztfelhasználóval és adattal.
    ```bash
    node seed.js
    ```

6.  **Alkalmazás indítása:**
    ```bash
    node server.js
    ```
    *   A szerver a `http://localhost:3000` címen lesz elérhető.

## 🔑 Belépési adatok (Teszteléshez)

A `seed.js` futtatása után a következő felhasználókkal próbálhatod ki a rendszert:

*   **Adminisztrátor:**
    *   Email: `admin@example.com`
    *   Jelszó: `admin123`
*   **Teszt Felhasználó:**
    *   Email: `teszt@example.com`
    *   Jelszó: `user123`
*   **Generált felhasználók:**
    *   Jelszó: `user123`
