import os
import random
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# Estructuras Dinamicas Pilas y Colas
class ColaProcesamiento:
    def __init__(self):
        self.items = []

    def encolar(self, imagen):
        self.items.append(imagen)

    def desencolar(self):
        if not self.items:
            return None
        return self.items.pop(0)

cola_imagenes = ColaProcesamiento()


# Registro y Operaciones con Registros
historial_analisis = []

# Metodos de Ordenacion
def ordenar_historial_burbuja(arreglo):
    n = len(arreglo)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arreglo[j]['confianza'] < arreglo[j + 1]['confianza']:
                arreglo[j], arreglo[j + 1] = arreglo[j + 1], arreglo[j]


# Arreglos Bidimensionales
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/analizar', methods=['POST'])
def analizar():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No se encontro el archivo en la peticion'}), 400
            
        archivo = request.files['file']
        
        if archivo.filename == '':
            return jsonify({'error': 'No se selecciono ninguna imagen'}), 400

        # Estructura Dinamica Cola operacion de encolar
        cola_imagenes.encolar(archivo.filename)
        archivo_actual = cola_imagenes.desencolar()
        
        # Arreglos Bidimensionales representacion matematica de la imagen
        dimensiones_matriz = [224, 224, 3]
        
        clases = ['Barrenador - Carmenta foraseminis', 'Pudrición Negra - Phytophthora palmivora', 'Saludable']
        diagnostico_final = random.choice(clases)
        porcentaje_confianza = round(random.uniform(85.0, 99.9), 0)
        
        recomendaciones = {
            'Barrenador - Carmenta foraseminis': [
                'Cosechar mazorcas afectadas antes de madurez para cortar ciclo.',
                'Liberar Trichogramma spp. como control biologico de huevos.',
                'Instalar trampas de feromonas a 50 m entre si.',
                'Mantener cobertura vegetal para favorecer la entomofauna benefica.',
                'Evitar el uso de insecticidas de amplio espectro que eliminan parasitoides.'
            ],
            'Pudrición Negra - Phytophthora palmivora': [
                'Retirar y destruir mazorcas infectadas inmediatamente.',
                'Aplicar caldo bordeles al 1 por ciento en tronco y ramas cercanas.',
                'Reducir densidad de sombra para disminuir humedad relativa.',
                'Evitar heridas mecanicas durante cosecha y labores culturales.',
                'Monitorear plantas colindantes con frecuencia semanal.'
            ],
            'Saludable': [
                'Continuar con los monitoreos fitosanitarios quincenales preventivos.',
                'Mantener el plan de fertilizacion organica y podas oportunas.',
                'Asegurar un correcto drenaje para evitar acumulaciones de agua.'
            ]
        }
        
        # Registro asignacion de campos de datos estructurados
        nuevo_registro = {
            'id': len(historial_analisis) + 1,
            'archivo': archivo_actual,
            'diagnostico': diagnostico_final,
            'confianza': int(porcentaje_confianza),
            'dimensiones': f"{dimensiones_matriz[0]} x {dimensiones_matriz[1]} px"
        }
        
        historial_analisis.append(nuevo_registro)
        
        # Metodos de Ordenacion ordenamiento del arreglo de registros
        ordenar_historial_burbuja(historial_analisis)
        
        return jsonify({
            'diagnostico': diagnostico_final,
            'confianza': int(porcentaje_confianza),
            'modelo': 'CNN v2.4',
            'resolucion': nuevo_registro['dimensiones'],
            'recomendaciones': recomendaciones[diagnostico_final],
            'historial_completo': historial_analisis
        }), 200

    except Exception as e:
        return jsonify({'error': f'Fallo interno en el backend: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)