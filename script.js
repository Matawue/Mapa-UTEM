// 1. TU API KEY
mapboxgl.accessToken = '';

// 2. CONFIGURACIÓN INICIAL DEL MAPA
const map = new mapboxgl.Map({
    container: 'map', 
    style: 'mapbox://styles/matawue/cmq8m7idk003e01s5glg01pv5', 
    center: [-70.5973, -33.4662], 
    zoom: 17, 
    pitch: 60, 
    bearing: -20 
});

map.addControl(new mapboxgl.NavigationControl());

map.on('error', (e) => {
    console.error('Error reportado por Mapbox:', e.error || e);
});

// 3. CARGAR DATOS Y PROCESAR CAPAS
map.on('load', () => {
    
    map.addSource('campus-utem', {
        'type': 'geojson',
        'data': './campus.geojson' 
    });

    map.addLayer({
        'id': 'edificios-base',
        'type': 'fill',
        'source': 'campus-utem',
        'filter': ['==', '$type', 'Polygon'], 
        'paint': {
            'fill-color': '#003366', 
            'fill-opacity': 0.8
        }
    });

    map.addLayer({
        'id': 'edificios-3d',
        'type': 'fill-extrusion', 
        'source': 'campus-utem',
        'filter': ['==', '$type', 'Polygon'], 
        'paint': {
            'fill-extrusion-color': '#aaa', 
            'fill-extrusion-height': ['get', 'altura'], 
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 0.6
        }
    });

    map.addLayer({
        'id': 'edificio-destacado',
        'type': 'fill-extrusion',
        'source': 'campus-utem',
        'filter': ['==', 'nombre', ''],
        'paint': {
            'fill-extrusion-color': '#ffc107', 
            'fill-extrusion-height': ['get', 'altura'],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 0.9 
        }
    });

    map.addLayer({
        'id': 'edificios-nombres',
        'type': 'symbol', 
        'source': 'campus-utem',
        'filter': ['==', '$type', 'Polygon'], 
        'layout': {
            'text-field': ['case', ['has', 'nombre'], ['get', 'nombre'], ''],
            'text-size': 12,
            'text-font': ['DIN Offc Pro Bold', 'Arial Unicode MS Regular'],
            'text-allow-overlap': false, 
            'text-ignore-placement': false,
            'text-offset': [0, -1] 
        },
        'paint': {
            'text-color': '#003366', 
            'text-halo-color': 'rgba(255,255,255,0.8)', 
            'text-halo-width': 2
        }
    });

    map.addLayer({
        'id': 'rutas-grafo',
        'type': 'line',
        'source': 'campus-utem',
        'filter': ['==', '$type', 'LineString'], 
        'layout': {
            'line-join': 'round',
            'line-cap': 'round',
            'visibility': 'none' 
        },
        'paint': {
            'line-color': '#00ff00', 
            'line-width': 5
        }
    });
    
    // --- BASE DE DATOS LOCAL (DETALLADA Y CORREGIDA) ---
    const baseDeDatos = {
        "M1": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Bienestar Estudiantil", "Secretaría de Estudios", "Lab. de Plan Común", "Depto. de Física"],
                "Piso 2": ["Laboratorios de Física (A al E)", "Pañol", "Baños"],
                "Piso 3": ["Sala M1-301", "Sala M1-302", "Sala M1-303", "Sala M1-304", "Sala M1-305", "Sala M1-306", "Lab. de Suelos y Medio Ambiente", "Baños"],
                "Piso 4": ["Laboratorio 01", "Laboratorio 02", "Laboratorio 03", "Laboratorio 04", "Baños"]
            }
        },
        "Biblioteca": {
            "tiene_ascensor": true, "baño_inclusivo": true,
            "pisos": {
                "Piso -1": ["Espacio lúdico", "Juegos y Consolas", "Salas de estudio grupales"],
                "Piso 1": ["Salas de estudio", "Recepción"],
                "Piso 2": ["Zona PC", "Préstamo de computadores"],
                "Piso 3": ["Sala de estudio Postgrado"]
            }
        },
        "M2": {
            "tiene_ascensor": false, "baño_inclusivo": true,
            "pisos": {
                "Piso 1": ["Casino Central"],
                "Piso 2": ["Sala M2-201", "Sala M2-202", "Sala M2-203", "Sala M2-204", "Baño Hombres", "Baño Mixto"],
                "Piso 3": ["Sala M2-301", "Sala M2-302"]
            }
        },
        "M3": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Sala M3-101", "Sala M3-102", "Sala M3-103", "Sala M3-104", "Sala Carrera de Geomensura"],
                "Piso 3": ["Sala M3-301", "Sala M3-302", "Sala M3-303", "Sala M3-304", "Baños Hombres y Mujeres"],
                "Piso 4": ["Laboratorios M3"]
            }
        },
        "M5": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Lobby", "Lab Biología y Microbiología", "Baños", "Facultad de Ciencias Naturales"],
                "Piso 2": ["Sala M5-206", "Sala M5-207", "Sala M5-208", "Sala M5-209", "Sala M5-210"],
                "Piso 3": ["Depto Química y Biotecnología", "Depto Matemáticas", "Sala de Reuniones"],
                "Piso 4": ["Lab. Docencia Química Analítica", "Lab. Docencia Orgánica", "Lab. Docencia Inorgánica", "Lab Nanotecnología", "Bodega de Solventes"]
            }
        },
        "M6": {
            "tiene_ascensor": false, "baño_inclusivo": true,
            "pisos": {
                "Piso 1": ["Sala M6-114 (Lab de Fabricación)", "Sala M6-111", "Sala M6-122 (Lab Análisis Alimentos)", "Sala M6-103 (Planta Piloto)", "Sala M6-101 (Lab Energía y Automoción)", "Baño mixto adaptado"],
                "Piso 2": ["Lab. Simulación Computacional (M6-206)", "Lab. Nanomateriales (M6-208)", "Lab. Simulación de Procesos (M6-212)", "Laboratorio M6-203", "Laboratorio M6-204", "Sala M6-205", "Sala M6-207", "Sala M6-209", "Sala M6-211", "Sala M6-213", "Sala M6-214", "Baños Hombres y Mujeres"],
                "Piso 3": ["Sala M6-330 (Lab Ensayos Mecánicos)", "Sala M6-322 (Depto Química)", "Depto Mecánica", "Peluquería", "Baño Hombres"],
                "Piso 4": ["Sala M6-400 (Lab ICI-LAB)"]
            }
        },
        "M7": {
            "tiene_ascensor": true, "baño_inclusivo": true,
            "pisos": {
                "Piso 1": ["Escuela de Electrónica", "Escuela de Industria", "Escuela de Informática", "Escuela de Mecánica", "Escuela de Geomensura", "Bachillerato"],
                "Piso 2": ["Depto de Electricidad", "Consejo Facultad de Ingeniería"],
                "Piso 3": ["Depto de Informática", "Laboratorio Informática N° 7"]
            }
        },
        "M8": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Salas de Mecánica", "Salas de Química", "Salas de Informática", "Lab Bioprocesos", "Club EXDEV", "Club CTT"]
            }
        },
        "Gimnasio": {
            "tiene_ascensor": false, "baño_inclusivo": true,
            "pisos": {
                "Piso 1": ["Zona Deportiva 'El Ignacio'", "Camerines", "Butacas"]
            }
        },
        "Sesaes": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["SESAES (Enfermería / Primeros Auxilios)"]
            }
        },
        "Decanato": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Decanato (Facultad de Economía)", "Baños Trabajadores", "Invernadero", "Container Azul"]
            }
        },
        "Salas M10": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Sala M10-1", "Sala M10-2", "Sala M10-3", "Sala M10-4", "Sala M10-5", "Sala M10-6", "Sala M10-7", "Laboratorio 2", "Encarpado (Espacio PACE)"],
                "Piso 2": ["Sala M10-8", "Sala M10-9"]
            }
        },
        "Baños M10": {
            "tiene_ascensor": false, "baño_inclusivo": true,
            "pisos": {
                "Piso 1": ["Baños Hombres y Mujeres"]
            }
        },
        "Guardia M10": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Caseta de Guardia / Seguridad"]
            }
        },
        "salas de clubes": {
            "tiene_ascensor": false, "baño_inclusivo": false,
            "pisos": {
                "Piso 1": ["Espacios reservados para clubes estudiantiles"]
            }
        }
    };
    // --------------------------------------------------------------

    
    // --- LÓGICA DE MENÚS DESPLEGABLES ---
    const selectDestino = document.getElementById('select-destino');
    const selectPiso = document.getElementById('select-piso');
    const selectSala = document.getElementById('select-sala');

    for (const edificio in baseDeDatos) {
        let option = document.createElement('option');
        option.value = edificio;
        option.innerText = edificio;
        selectDestino.appendChild(option);
    }

    selectDestino.addEventListener('change', () => {
        selectPiso.innerHTML = ''; 
        const pisos = baseDeDatos[selectDestino.value].pisos;
        for (const piso in pisos) {
            let option = document.createElement('option');
            option.value = piso;
            option.innerText = piso;
            selectPiso.appendChild(option);
        }
        selectPiso.dispatchEvent(new Event('change')); 
    });

    selectPiso.addEventListener('change', () => {
        selectSala.innerHTML = ''; 
        const salas = baseDeDatos[selectDestino.value].pisos[selectPiso.value];
        salas.forEach(sala => {
            let option = document.createElement('option');
            option.value = sala;
            option.innerText = sala;
            selectSala.appendChild(option);
        });
    });

    selectDestino.dispatchEvent(new Event('change'));
    // ----------------------------------------------

    // Controles de botones laterales
    document.getElementById('btn-ruta').addEventListener('click', function() {
        const visibilidad = map.getLayoutProperty('rutas-grafo', 'visibility');
        if (visibilidad === 'none') {
            map.setLayoutProperty('rutas-grafo', 'visibility', 'visible');
            this.style.backgroundColor = '#cc0000'; 
            this.innerText = '👁️ Ocultar rutas';
        } else {
            map.setLayoutProperty('rutas-grafo', 'visibility', 'none');
            this.style.backgroundColor = '#003366'; 
            this.innerText = '👁️ Ver todas las rutas';
        }
    });

    document.getElementById('btn-principal').addEventListener('click', () => {
        map.flyTo({ center: [-70.5973, -33.4662], zoom: 17, pitch: 60, bearing: -20, essential: true, duration: 2000 });
    });

    document.getElementById('btn-m10').addEventListener('click', () => {
        map.flyTo({ center: [-70.5979, -33.4696], zoom: 17.5, pitch: 60, bearing: -20, essential: true, duration: 2000 });
    });

    // --- NUEVA LÓGICA: FILTRO DE BAÑOS INCLUSIVOS ---
    let filtroBanosActivo = false;
    document.getElementById('btn-banos').addEventListener('click', function() {
        filtroBanosActivo = !filtroBanosActivo;
        const panelEstado = document.getElementById('panel-estado');
        const panelTitulo = document.getElementById('panel-estado-titulo');
        const panelMensaje = document.getElementById('panel-estado-mensaje');

        if (filtroBanosActivo) {
            this.style.backgroundColor = '#333'; 
            this.innerText = '🔄 Quitar Filtro de Baños';

            // Buscar qué edificios tienen el baño
            const edificiosInclusivos = Object.keys(baseDeDatos).filter(ed => baseDeDatos[ed].baño_inclusivo);

            // Cambiar color: Turquesa a los que tienen, gris oscuro a los que no
            map.setPaintProperty('edificios-3d', 'fill-extrusion-color', [
                'case',
                ['in', ['get', 'nombre'], ['literal', edificiosInclusivos]],
                '#00d2ff', // Cyan brillante
                '#555555'  // Gris oscurecido para resaltar
            ]);

            panelEstado.style.display = 'block';
            panelTitulo.innerText = "🚻 INFRAESTRUCTURA INCLUSIVA";
            panelTitulo.style.color = "#00d2ff";
            panelMensaje.innerHTML = `Los edificios resaltados en color turquesa cuentan con instalaciones sanitarias adaptadas para movilidad reducida:<br><br><strong>${edificiosInclusivos.join(', ')}</strong>`;
        } else {
            this.style.backgroundColor = '#17a2b8';
            this.innerText = '🚻 Destacar Baños Adaptados';
            
            // Volver al color normal
            map.setPaintProperty('edificios-3d', 'fill-extrusion-color', '#aaa');
            panelEstado.style.display = 'none';
        }
    });

    // CONEXIÓN BACKEND Y PANEL ESTADO
    document.getElementById('btn-calcular').addEventListener('click', () => {
        const destino = document.getElementById('select-destino').value;
        const piso = document.getElementById('select-piso').value;
        const sala = document.getElementById('select-sala').value;
        
        const btnCalcular = document.getElementById('btn-calcular');
        const panelEstado = document.getElementById('panel-estado');
        const panelTitulo = document.getElementById('panel-estado-titulo');
        const panelMensaje = document.getElementById('panel-estado-mensaje');

        btnCalcular.innerText = "⏳ Validando...";
        btnCalcular.style.backgroundColor = "#ffc107"; 
        
        map.setFilter('edificio-destacado', ['==', 'nombre', '']);

        fetch('http://127.0.0.1:5000/validar_ruta', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ destino: destino, piso: piso, sala: sala, movilidad_reducida: true })
        })
        .then(response => response.json())
        .then(data => {
            btnCalcular.innerText = "🔍 Validar Accesibilidad";
            btnCalcular.style.backgroundColor = "#28a745"; 
            
            panelEstado.style.display = 'block';

            if (data.viable) {
                const ascensorLocal = baseDeDatos[destino].tiene_ascensor;

                if (!ascensorLocal && piso !== "Piso 1" && piso !== "Piso -1") {
                    panelTitulo.innerText = "⚠️ ADVERTENCIA DE SEGURIDAD";
                    panelTitulo.style.color = "#cc0000"; 
                    panelMensaje.innerHTML = `<strong>${sala}</strong> es accesible por el mapa exterior, pero el sistema detecta falta de elevador en el ${destino} para el ${piso}.<br><br>Sugerencia: Verificar en terreno.`;
                    map.setLayoutProperty('rutas-grafo', 'visibility', 'visible');
                } else {
                    panelTitulo.innerText = "✅ RUTA CONFIRMADA";
                    panelTitulo.style.color = "#28a745"; 
                    panelMensaje.innerHTML = `La ruta hacia <strong>${sala}</strong> es totalmente accesible.<br><br>${data.mensaje}`;
                    map.setLayoutProperty('rutas-grafo', 'visibility', 'visible');
                    map.setFilter('edificio-destacado', ['==', 'nombre', destino]);
                }
            } else {
                panelTitulo.innerText = "🚫 ACCESO RESTRINGIDO";
                panelTitulo.style.color = "#cc0000"; 
                panelMensaje.innerHTML = `Imposible llegar a <strong>${sala}</strong>.<br><br>${data.mensaje}`;
                map.setLayoutProperty('rutas-grafo', 'visibility', 'none');
                map.setFilter('edificio-destacado', ['==', 'nombre', '']);
            }
        })
        .catch(error => {
            console.error("Error del servidor:", error);
            btnCalcular.innerText = "🔍 Validar Accesibilidad";
            btnCalcular.style.backgroundColor = "#28a745";
            
            panelEstado.style.display = 'block';
            panelTitulo.innerText = "⚠️ ERROR DE CONEXIÓN";
            panelTitulo.style.color = "#cc0000";
            panelMensaje.innerText = "No se pudo contactar al servidor backend. Asegúrate de que app.py esté corriendo en la terminal.";
        });
    });

    // 4. INTERACTIVIDAD DE CLIC
    map.on('click', 'edificios-3d', (e) => {
        const idEdificio = e.features[0].properties.nombre;
        if (!idEdificio || !baseDeDatos[idEdificio]) return;
        
        let contenidoHTML = `<div class="popup-titulo">${idEdificio}</div>`;
        const edificioData = baseDeDatos[idEdificio];
        const cantidadPisos = Object.keys(edificioData.pisos).length;

        if (edificioData.tiene_ascensor) {
            contenidoHTML += `<div style="color: #28a745; font-size: 11px; margin-bottom: 8px; font-weight: bold;">✅ Acceso Universal (Cuenta con Ascensor)</div>`;
        } else if (cantidadPisos > 1) {
            contenidoHTML += `<div style="color: #cc0000; font-size: 11px; margin-bottom: 8px; font-weight: bold;">⚠️ Sin Ascensor (Pisos superiores no accesibles)</div>`;
        } else {
            contenidoHTML += `<div style="color: #28a745; font-size: 11px; margin-bottom: 8px; font-weight: bold;">✅ Acceso Universal (Edificio de un solo nivel)</div>`;
        }

        if (edificioData.baño_inclusivo) {
            contenidoHTML += `<div style="color: #17a2b8; font-size: 11px; margin-bottom: 8px; font-weight: bold;">🚻 Cuenta con Baño Adaptado</div>`;
        }

        contenidoHTML += `<div style="max-height: 150px; overflow-y: auto; border-top: 1px solid #ccc; padding-top: 5px;">`;
        
        for (const [nombrePiso, salas] of Object.entries(edificioData.pisos)) {
            const esAccesible = edificioData.tiene_ascensor || nombrePiso === "Piso 1" || nombrePiso === "Piso -1";
            const estiloRestringido = !esAccesible ? "opacity: 0.4; text-decoration: line-through; color: #777;" : "";
            
            contenidoHTML += `<strong style="color:#003366; font-size:12px; ${estiloRestringido}">${nombrePiso}</strong>
                              <ul style="margin-top:2px; margin-bottom:8px; padding-left:20px; font-size:11px; color:#444; ${estiloRestringido}">`;
            salas.forEach(sala => { contenidoHTML += `<li>${sala}</li>`; });
            contenidoHTML += `</ul>`;
        }
        contenidoHTML += `</div>`;

        new mapboxgl.Popup().setLngLat(e.lngLat).setHTML(contenidoHTML).addTo(map);
    });

    map.on('mouseenter', 'edificios-3d', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'edificios-3d', () => { map.getCanvas().style.cursor = ''; });
});