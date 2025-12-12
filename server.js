const express = require('express');
const path = require('path');
const os = require('os');
const app = express();
const { partidos, guardarResultados, contarVotos, armarSiguienteFase } = require('./eliminacion');

app.use(express.json());

// Endpoint para obtener el estado actual del torneo
app.get('/api/torneo', (req, res) => {
    res.json(partidos);
});

// Endpoint para servir la interfaz gráfica (HTML)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint para registrar un voto en un partido específico
// Se asume que el frontend envía { fase: 'octavos', indicePartido: 0, votante: 'Pepe', voto: 'EquipoA' }
app.post('/api/votar', (req, res) => {
    const { fase, indicePartido, votante, voto } = req.body;
    
    if (partidos[fase] && partidos[fase][indicePartido]) {
        const partido = partidos[fase][indicePartido];
        partido.votos[votante] = voto;
        contarVotos(partido.votos, partido);
        guardarResultados();
        res.json({ success: true, partido });
    } else {
        res.status(404).json({ error: 'Partido no encontrado' });
    }
});

// Endpoint para armar la siguiente fase (lógica del menú "Jugar X")
app.post('/api/avanzar-fase', (req, res) => {
    const { faseActual, faseSiguiente } = req.body;
    
    if (partidos[faseActual] && partidos[faseSiguiente]) {
        armarSiguienteFase(partidos[faseActual], partidos[faseSiguiente]);
        guardarResultados();
        res.json({ success: true, message: `Fase ${faseSiguiente} generada.` });
    } else {
        res.status(400).json({ error: 'Fases inválidas' });
    }
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo localmente en http://localhost:${PORT}`);
    
    // Mostrar IP de la red para facilitar el acceso desde otros dispositivos
    const interfaces = os.networkInterfaces();
    Object.keys(interfaces).forEach((ifname) => {
        interfaces[ifname].forEach((iface) => {
            if (iface.family === 'IPv4' && !iface.internal) {
                console.log(`Accede desde tu red en: http://${iface.address}:${PORT}`);
            }
        });
    });
});