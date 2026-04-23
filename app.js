document.addEventListener('DOMContentLoaded', function () {
    // 1. INISIALISASI MAP
    const map = new maplibregl.Map({
        container: 'map',
        style: 'https://basemap.mapid.io/styles/basic/style.json?key=69d1153217b886e281c4e92b',
        center: [106.827, -6.175],
        zoom: 13
    });

    // 2. DATA GEOJSON (DATA LAMA + DATA TITIK BARU sesuai task)
    //    Saya menambahkan 3 titik baru: Taman Ismail Marzuki, Stasiun Gambir, dan Plaza Indonesia
    const geojson = {
        "type": "FeatureCollection",
        "features": [
            // Data lama
            { "type": "Feature", "properties": { "nama": "Monas", "kategori": "monumen" }, "geometry": { "coordinates": [106.82678, -6.17680], "type": "Point" } },
            { "type": "Feature", "properties": { "nama": "Perpusnas", "kategori": "pendidikan" }, "geometry": { "coordinates": [106.82697, -6.18156], "type": "Point" } },
            { "type": "Feature", "properties": { "nama": "Masjid Istiqal", "kategori": "ibadah" }, "geometry": { "coordinates": [106.83106, -6.17017], "type": "Point" } },
            { "type": "Feature", "properties": { "nama": "Gereja Katedral", "kategori": "ibadah" }, "geometry": { "coordinates": [106.83324, -6.16921], "type": "Point" } },
            // Data Baru
            { "type": "Feature", "properties": { "nama": "Taman Ismail Marzuki (TIM)", "kategori": "budaya" }, "geometry": { "coordinates": [106.82950, -6.18320], "type": "Point" } },
            { "type": "Feature", "properties": { "nama": "Stasiun Gambir", "kategori": "transportasi" }, "geometry": { "coordinates": [106.83010, -6.17650], "type": "Point" } },
            { "type": "Feature", "properties": { "nama": "Plaza Indonesia", "kategori": "belanja" }, "geometry": { "coordinates": [106.82080, -6.19450], "type": "Point" } }
        ]
    };

    // 3. SAAT MAP SIAP
    map.on('load', () => {
        map.addSource('points-source', {
            type: 'geojson',
            data: geojson
        });

        // === LAYER LINGKARAN (untuk titik) ===
        map.addLayer({
            id: 'points-layer',
            type: 'circle',
            source: 'points-source',
            paint: {
                'circle-radius': 8,
                'circle-color': '#FF0000',
                'circle-opacity': 1,
                'circle-stroke-width': 2,
                'circle-stroke-color': '#FFFFFF'
            }
        });

        // === LAYER LABEL TEKS (Task poin 3: tampilkan label) ===
        map.addLayer({
            id: 'points-label',
            type: 'symbol',
            source: 'points-source',
            layout: {
                'text-field': ['get', 'nama'],    
                'text-size': 12,
                'text-offset': [0, 1.5],          
                'text-anchor': 'top',
                'text-allow-overlap': false,
                'text-ignore-placement': false
            },
            paint: {
                'text-color': '#000000',
                'text-halo-color': '#FFFFFF',
                'text-halo-width': 2
            }
        });

        console.log('✅ Peta siap, layer dan label telah ditambahkan');
    });


    // 1. VISIBILITY TOGGLE (Sembuhkan/Tampilkan Layer)
    let isVisible = true;
    const toggleBtn = document.getElementById('toggle-visibility');
    toggleBtn.addEventListener('click', () => {
        isVisible = !isVisible;
        const visibilityValue = isVisible ? 'visible' : 'none';
        map.setLayoutProperty('points-layer', 'visibility', visibilityValue);
        map.setLayoutProperty('points-label', 'visibility', visibilityValue);
        toggleBtn.textContent = isVisible ? 'Sembunyikan Layer' : 'Tampilkan Layer';
    });

    // 2. UBAH WARNA LAYER (setPaintProperty)
    const colorSelect = document.getElementById('change-color');
    colorSelect.addEventListener('change', (e) => {
        const newColor = e.target.value;
        map.setPaintProperty('points-layer', 'circle-color', newColor);
    });

    // 3. UBAH OPACITY LAYER
    const opacitySlider = document.getElementById('change-opacity');
    const opacitySpan = document.getElementById('opacity-value');
    opacitySlider.addEventListener('input', (e) => {
        const newOpacity = parseFloat(e.target.value);
        map.setPaintProperty('points-layer', 'circle-opacity', newOpacity);
        opacitySpan.textContent = newOpacity.toFixed(1);
    });

    // 4. FILTER DATA - Filter berdasarkan nama
    function applyFilter(namaFilter) {
        if (!map.getLayer('points-layer')) return;
        
        if (namaFilter === 'all') {
            // Reset filter (tampilkan semua)
            map.setFilter('points-layer', null);
            map.setFilter('points-label', null);
        } else {
            const filter = ['==', ['get', 'nama'], namaFilter];
            map.setFilter('points-layer', filter);
            map.setFilter('points-label', filter);
        }
    }

    // Tombol filter
    document.getElementById('filter-all').addEventListener('click', () => applyFilter('all'));
    document.getElementById('filter-monas').addEventListener('click', () => applyFilter('Monas'));
    document.getElementById('filter-istiqal').addEventListener('click', () => applyFilter('Masjid Istiqal'));

    // Popup Peta
    map.on('click', 'points-layer', (e) => {
        const features = e.features;
        if (features.length > 0) {
            const props = features[0].properties;
            const coordinates = e.lngLat;
            const nama = props.nama || 'Tidak diketahui';
            const kategori = props.kategori || '-';
            
            new maplibregl.Popup()
                .setLngLat(coordinates)
                .setHTML(`
                    <div style="font-family: sans-serif; padding: 5px;">
                        <strong>📍 ${nama}</strong><br>
                        Kategori: ${kategori}
                    </div>
                `)
                .addTo(map);
        }
    });

    // Ubah cursor jadi pointer saat hover di titik
    map.on('mouseenter', 'points-layer', () => {
        map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'points-layer', () => {
        map.getCanvas().style.cursor = '';
    });
});