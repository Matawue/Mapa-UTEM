from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app) # Permite que el HTML local hable con Python

# Nuestra "Base de Datos" temporal en el backend (Mock NoSQL)
base_de_datos = {
    # Campus Principal
    "M1": {"tiene_ascensor": False},
    "Biblioteca": {"tiene_ascensor": True},
    "M2": {"tiene_ascensor": False},
    "M3": {"tiene_ascensor": False},
    "M5": {"tiene_ascensor": False},
    "M6": {"tiene_ascensor": False},
    "M7": {"tiene_ascensor": True},
    "M8": {"tiene_ascensor": False},
    "Gimnasio": {"tiene_ascensor": False},
    "Sesaes": {"tiene_ascensor": False},
    "Decanato": {"tiene_ascensor": False},
    "salas de clubes": {"tiene_ascensor": False},
    
    # Sector M10
    "Salas M10": {"tiene_ascensor": False},
    "Baños M10": {"tiene_ascensor": False},
    "Guardia M10": {"tiene_ascensor": False}
}

@app.route('/validar_ruta', methods=['POST'])
def validar_ruta():
    datos = request.json
    edificio_destino = datos.get('destino')
    piso_destino = datos.get('piso')
    movilidad_reducida = datos.get('movilidad_reducida', True)

    # Validaciones de seguridad
    if edificio_destino not in base_de_datos:
        return jsonify({
            "viable": False, 
            "mensaje": f"⚠️ Error: El {edificio_destino} no está registrado en la base de datos central. Contactar a soporte."
        })

    edificio = base_de_datos[edificio_destino]
    
    # El motor matemático/lógico de accesibilidad
    if movilidad_reducida:
        # Regla: Si no tiene ascensor y el destino no es el primer piso (o subterráneo)
        if not edificio["tiene_ascensor"] and piso_destino not in ["Piso 1", "Piso -1"]:
            return jsonify({
                "viable": False, 
                "mensaje": f"Acceso restringido: El {edificio_destino} no cuenta con elevador para llegar al {piso_destino}."
            })
            
    # Si pasa todas las pruebas, la ruta es válida
    return jsonify({
        "viable": True, 
        "mensaje": f"Ruta accesible calculada con éxito hacia {edificio_destino}, {piso_destino}."
    })

if __name__ == '__main__':
    print("🚀 Motor de Accesibilidad UTEM corriendo en el puerto 5000...")
    app.run(debug=True, port=5000)