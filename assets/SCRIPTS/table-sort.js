document.addEventListener('DOMContentLoaded', function() {
    const tables = document.querySelectorAll('table');

    tables.forEach(table => {
        const headers = table.querySelectorAll('thead th');
        
        headers.forEach((header, index) => {
            // Skip if it's an "Actions" column or empty
            if (header.innerText.trim().toLowerCase() === 'műveletek' || header.innerText.trim() === '') {
                return;
            }

            header.style.cursor = 'pointer';
            header.title = "Kattints a rendezéshez";
            
            header.addEventListener('click', () => {
                const tbody = table.querySelector('tbody');
                if (!tbody) return;
                
                const rows = Array.from(tbody.querySelectorAll('tr'));
                
                // Ha csak 1 sor van (pl "Nincs adat"), ne rendezzünk
                if (rows.length === 1 && rows[0].cells.length === 1) return;

                const currentDir = header.getAttribute('data-sort-dir');
                const direction = currentDir === 'asc' ? 'desc' : 'asc';
                
                // Reset other headers
                headers.forEach(h => {
                    h.removeAttribute('data-sort-dir');
                    const icon = h.querySelector('.sort-icon');
                    if(icon) icon.remove();
                });
                
                header.setAttribute('data-sort-dir', direction);

                const sortedRows = rows.sort((a, b) => {
                    // Ha nincs elég cella (pl colspan miatt), akkor hagyjuk
                    if (a.cells.length <= index || b.cells.length <= index) return 0;

                    let aCol = a.cells[index].innerText.trim();
                    let bCol = b.cells[index].innerText.trim();

                    // Próbáljuk számként kezelni (kivesszük a szóközöket, pontokat ezres elválasztónál)
                    // Magyar formátum: 1 234 vagy 1.234, illetve ID esetén #123
                    const cleanNumber = (str) => {
                        // Ha dátumra hasonlít (pl. 2023. 01. 01.), ne legyen szám
                        if (str.match(/\d{4}\.\s\d{2}\.\s\d{2}\./)) return NaN;
                        
                        // Csak számjegyek, mínusz jel, tizedespont megtartása (illetve a # eltávolítása)
                        // Eltávolítjuk a # jelet és a szóközöket
                        let cleaned = str.replace(/#/g, '').replace(/\s/g, '');
                        
                        // Ha van benne vessző, azt pontra cseréljük (tizedesjegy)
                        cleaned = cleaned.replace(/,/g, '.');

                        // Ha az eredmény üres string, akkor NaN
                        if (cleaned === '') return NaN;

                        return parseFloat(cleaned);
                    };

                    const aNum = cleanNumber(aCol);
                    const bNum = cleanNumber(bCol);

                    if (!isNaN(aNum) && !isNaN(bNum)) {
                        return direction === 'asc' ? aNum - bNum : bNum - aNum;
                    }

                    return direction === 'asc' ? aCol.localeCompare(bCol, 'hu') : bCol.localeCompare(aCol, 'hu');
                });

                // Ikon hozzáadása
                const icon = document.createElement('i');
                icon.classList.add('bi', direction === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down', 'sort-icon', 'ms-1', 'small');
                header.appendChild(icon);

                // Újrarendezés a DOM-ban
                tbody.append(...sortedRows);
            });
        });
    });
});

