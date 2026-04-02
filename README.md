# Calculadora de Horas Extras - Chile

Aplicación web para calcular horas extras según la legislación laboral chilena.

## Características

- **Cálculo detallado** de horas extras diurnas y nocturnas según el Código del Trabajo de Chile
- **Recargo domingo/festivo** del 100% adicional
- **Historial persistente** de cálculos guardados en el navegador
- **Conversión a USD** con tasa de cambio configurable
- **Exportación a CSV** para análisis en Excel
- **Totalmente offline** - funciona sin conexión a internet

## Reglas de Cálculo Implementadas

### Horas Extras Diurnas (6:00-22:00)
- Primeras 2 horas: 1.5x la tarifa base
- Desde la 3ra hora: 2x la tarifa base

### Horas Extras Nocturnas (22:00-6:00)
- Primeras 2 horas: 1.75x la tarifa base
- Desde la 3ra hora: 2.25x la tarifa base

### Domingos y Festivos
- Recargo adicional del 100% sobre el total ya calculado

## Uso

1. **Abra `index.html`** en cualquier navegador web moderno
2. **Ingrese los datos**:
   - Valor hora normal (CLP)
   - Horas normales trabajadas
   - Horas extras diurnas
   - Horas extras nocturnas
   - Marque si es domingo/festivo
   - Ingrese la tasa de cambio USD (ej: 900 = 1 USD = 900 CLP)
3. **Haga clic en "Calcular"** para ver el desglose detallado
4. **Use los botones de historial** para gestionar sus cálculos anteriores

## Funciones Disponibles

- **Calcular**: Realiza el cálculo completo con desglose detallado
- **Limpiar historial**: Elimina todos los cálculos guardados
- **Exportar CSV**: Descarga el historial completo en formato Excel
- **Guardado automático**: La tasa de cambio se recuerda para próximos usos

## Estructura del Proyecto

```
├── index.html          # Página principal con interfaz
├── style.css           # Estilos personalizados con Bootstrap
├── script.js           # Lógica de cálculo y gestión
└── README.md          # Este archivo
```

## Tecnologías Usadas

- **HTML5** - Estructura semántica
- **CSS3** - Estilos responsive con Bootstrap 5.3
- **JavaScript ES6+** - Lógica de cálculo y localStorage
- **Bootstrap 5.3** - Framework CSS via CDN

## Compatibilidad

- Navegadores modernos (Chrome, Firefox, Safari, Edge)
- Funciona completamente offline
- Responsive design para móviles y tablets

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.