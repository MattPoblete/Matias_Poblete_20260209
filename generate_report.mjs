import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  TableRow, TableCell, Table, WidthType, BorderStyle, PageBreak,
  Footer, PageNumber, NumberFormat, Header, ShadingType,
  TabStopPosition, TabStopType, convertInchesToTwip, ImageRun
} from "docx";
import * as fs from "fs";

// ============================================================
// CONSTANTES DE ESTILO
// ============================================================
const IACC_GREEN = "2E7D32";
const IACC_GREEN_LIGHT = "4CAF50";
const IACC_GREEN_BG = "E8F5E9";
const FONT = "Arial";
const FONT_SIZE = 24; // 12pt en half-points
const FONT_SMALL = 20; // 10pt
const FONT_LARGE = 28; // 14pt
const FONT_TITLE = 36; // 18pt
const FONT_HEADING = 32; // 16pt
const LINE_SPACING = 360; // 1.5 líneas

// ============================================================
// FUNCIONES HELPER
// ============================================================
function normalText(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size || FONT_SIZE,
    bold: opts.bold || false,
    italics: opts.italics || false,
    color: opts.color || "000000",
    ...opts,
  });
}

function normalParagraph(text, opts = {}) {
  return new Paragraph({
    children: [normalText(text, opts)],
    spacing: { after: opts.after || 200, line: opts.line || LINE_SPACING },
    alignment: opts.alignment || AlignmentType.JUSTIFIED,
    indent: opts.indent || undefined,
  });
}

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        font: FONT,
        size: level === HeadingLevel.HEADING_1 ? FONT_TITLE : FONT_HEADING,
        bold: true,
        color: IACC_GREEN,
      }),
    ],
    heading: level,
    spacing: { before: 300, after: 200 },
  });
}

function subHeading(text) {
  return heading(text, HeadingLevel.HEADING_2);
}

function bulletPoint(text) {
  return new Paragraph({
    children: [normalText(text)],
    bullet: { level: 0 },
    spacing: { after: 100, line: LINE_SPACING },
  });
}

function codeBlock(code) {
  const lines = code.split("\n");
  return lines.map(
    (line) =>
      new Paragraph({
        children: [
          new TextRun({
            text: line || " ",
            font: "Courier New",
            size: 18,
            color: "1A1A2E",
          }),
        ],
        spacing: { after: 0, line: 240 },
        shading: { type: ShadingType.SOLID, color: "F5F5F5" },
        indent: { left: convertInchesToTwip(0.3) },
      })
  );
}

function figureCaption(num, description) {
  return new Paragraph({
    children: [
      new TextRun({
        text: `Figura ${num}. `,
        font: FONT,
        size: FONT_SMALL,
        bold: true,
        italics: true,
      }),
      new TextRun({
        text: description,
        font: FONT,
        size: FONT_SMALL,
        italics: true,
      }),
    ],
    spacing: { before: 100, after: 200 },
    alignment: AlignmentType.LEFT,
  });
}

function figurePlaceholder(num, description) {
  return [
    new Paragraph({
      children: [
        new TextRun({
          text: `[INSERTAR CAPTURA DE PANTALLA AQUÍ]`,
          font: FONT,
          size: FONT_SIZE,
          color: "999999",
          italics: true,
        }),
      ],
      spacing: { before: 200, after: 100 },
      alignment: AlignmentType.CENTER,
      border: {
        top: { style: BorderStyle.DASHED, size: 1, color: "CCCCCC" },
        bottom: { style: BorderStyle.DASHED, size: 1, color: "CCCCCC" },
        left: { style: BorderStyle.DASHED, size: 1, color: "CCCCCC" },
        right: { style: BorderStyle.DASHED, size: 1, color: "CCCCCC" },
      },
    }),
    figureCaption(num, description),
  ];
}

function tableHeaderCell(text) {
  return new TableCell({
    children: [
      new Paragraph({
        children: [normalText(text, { bold: true, color: "FFFFFF" })],
        alignment: AlignmentType.CENTER,
      }),
    ],
    shading: { type: ShadingType.SOLID, color: IACC_GREEN },
    verticalAlign: "center",
  });
}

function tableCell(text) {
  return new TableCell({
    children: [
      new Paragraph({
        children: [normalText(text, { size: FONT_SMALL })],
      }),
    ],
    verticalAlign: "center",
  });
}

function emptyParagraph() {
  return new Paragraph({ children: [], spacing: { after: 100 } });
}

function sourceNote() {
  return new Paragraph({
    children: [
      new TextRun({
        text: "Fuente: elaboración propia.",
        font: FONT,
        size: FONT_SMALL,
        italics: true,
      }),
    ],
    spacing: { after: 200 },
  });
}

function referenceEntry(text) {
  return new Paragraph({
    children: [normalText(text, { size: FONT_SIZE })],
    spacing: { after: 200, line: LINE_SPACING },
    indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.5) },
    alignment: AlignmentType.LEFT,
  });
}

// ============================================================
// PORTADA
// ============================================================
const portada = [
  ...Array(4).fill(emptyParagraph()),
  new Paragraph({
    children: [
      new TextRun({
        text: "IACC",
        font: FONT,
        size: 56,
        bold: true,
        color: IACC_GREEN,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
  }),
  new Paragraph({
    children: [
      new TextRun({
        text: "Instituto Profesional IACC",
        font: FONT,
        size: FONT_LARGE,
        color: IACC_GREEN_LIGHT,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
  }),
  new Paragraph({
    children: [
      new TextRun({
        text: "Tarea Semana 7",
        font: FONT,
        size: 48,
        bold: true,
        color: IACC_GREEN,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
  }),
  new Paragraph({
    children: [
      new TextRun({
        text: "Acceso a Redes de Servicio",
        font: FONT,
        size: 40,
        bold: true,
        color: IACC_GREEN,
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
  }),
  new Paragraph({
    children: [
      new TextRun({
        text: "Desarrollo de Billetera Virtual MY WALLET",
        font: FONT,
        size: FONT_HEADING,
        italics: true,
        color: "444444",
      }),
    ],
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
  }),
  normalParagraph("Asignatura: Herramientas de Programación Móvil (HERPM1305_DES)", { alignment: AlignmentType.CENTER }),
  normalParagraph("Estudiante: Matías Poblete", { alignment: AlignmentType.CENTER, bold: true }),
  normalParagraph("Fecha: 09 de febrero de 2026", { alignment: AlignmentType.CENTER }),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// ÍNDICE
// ============================================================
const indice = [
  heading("ÍNDICE"),
  normalParagraph("1. Introducción"),
  normalParagraph("2. Desarrollo"),
  normalParagraph("    2.1 Pregunta 1: Acceso a Redes de Servicio"),
  normalParagraph("    2.2 Pregunta 2: Hilos y AsyncTask"),
  normalParagraph("    2.3 Pregunta 3: SharedPreferences y SplashScreen"),
  normalParagraph("3. Evidencias de Funcionamiento"),
  normalParagraph("4. Estructura del Proyecto"),
  normalParagraph("5. Código Fuente"),
  normalParagraph("6. Conclusiones"),
  normalParagraph("7. Referencias Bibliográficas"),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// INTRODUCCIÓN
// ============================================================
const introduccion = [
  heading("1. INTRODUCCIÓN"),
  normalParagraph(
    "El presente informe documenta el desarrollo de la aplicación móvil MY WALLET, una billetera virtual enfocada en Bitcoin, creada como parte de la tarea de la Semana 7 de la asignatura Herramientas de Programación Móvil. El proyecto aborda tres pilares fundamentales del desarrollo Android: el acceso a redes de servicio para consumir APIs REST, el manejo de operaciones asíncronas mediante hilos y AsyncTask, y la persistencia de datos de usuario mediante SharedPreferences junto con la implementación de un SplashScreen."
  ),
  normalParagraph(
    "La aplicación consume datos en tiempo real desde la API pública de mindicador.cl, específicamente el endpoint de Bitcoin (https://mindicador.cl/api/bitcoin), para mostrar cotizaciones históricas del criptoactivo. Este proceso involucra la conexión HTTP mediante HttpURLConnection, la deserialización de respuestas en formato JSON utilizando las clases JSONObject y JSONArray, y la verificación del estado de la red mediante ConnectivityManager y NetworkCapabilities."
  ),
  normalParagraph(
    "Adicionalmente, se implementa un sistema de autenticación local con persistencia de sesión mediante SharedPreferences, lo que permite al usuario mantener su sesión activa entre reinicios de la aplicación. La interfaz incluye un SplashScreen con temática de Bitcoin, una pantalla de login con validaciones de entrada, y una pantalla principal que presenta los datos de cotización en un ListView con adaptador personalizado."
  ),
  normalParagraph(
    "El desarrollo se realizó íntegramente en Kotlin, siguiendo las mejores prácticas recomendadas por la documentación oficial de Android Developers, incluyendo logging extensivo con Logcat, manejo del ciclo de vida de las Activities, y el patrón ViewHolder para optimización del ListView."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// PREGUNTA 1: Acceso a Redes de Servicio
// ============================================================
const pregunta1 = [
  heading("2. DESARROLLO"),
  subHeading("2.1 Pregunta 1: Acceso a Redes de Servicio"),
  normalParagraph(
    "\"Distingue de forma correcta los accesos a redes de servicio considerando conexiones HTTP, serialización y deserialización XML/JSON, cargar imágenes, estado de red y operaciones lentas con el objetivo de utilizarlos en una aplicación móvil.\"",
    { italics: true }
  ),
  emptyParagraph(),
  new Paragraph({
    children: [normalText("2.1.1 Conexiones HTTP con HttpURLConnection", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 200, after: 200 },
  }),
  normalParagraph(
    "En el desarrollo Android, el acceso a redes de servicio se realiza principalmente mediante conexiones HTTP. La clase HttpURLConnection, incluida en el paquete java.net, proporciona una interfaz nativa para realizar peticiones HTTP sin necesidad de bibliotecas externas. Esta clase permite configurar el método de la petición (GET, POST, PUT, DELETE), establecer tiempos de espera (timeout) y manejar las respuestas del servidor (Desarrolladores de Android, 2023)."
  ),
  normalParagraph(
    "En la aplicación MY WALLET, se utiliza HttpURLConnection para consumir la API REST de mindicador.cl. La conexión se configura con el método GET, un timeout de conexión de 10 segundos y un timeout de lectura de 10 segundos, lo que permite manejar adecuadamente situaciones donde el servidor no responde a tiempo."
  ),
  normalParagraph(
    "A continuación se muestra el fragmento de código que establece la conexión HTTP en la clase BitcoinApiTask:"
  ),
  ...codeBlock(`val url = URL(urlString)
val connection = url.openConnection() as HttpURLConnection
connection.requestMethod = "GET"
connection.connectTimeout = 10000
connection.readTimeout = 10000
connection.setRequestProperty("Accept", "application/json")

val responseCode = connection.responseCode
if (responseCode == HttpURLConnection.HTTP_OK) {
    val response = connection.inputStream.bufferedReader()
        .use { it.readText() }
    return parseJsonResponse(response)
}`),
  emptyParagraph(),
  normalParagraph(
    "Este código demuestra el proceso completo: se crea un objeto URL, se abre la conexión HTTP, se configura como petición GET con tiempos de espera, se verifica que el código de respuesta sea 200 (HTTP_OK), y se lee el cuerpo de la respuesta como texto plano para su posterior deserialización."
  ),

  new Paragraph({
    children: [normalText("2.1.2 Permisos de Red en AndroidManifest.xml", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Para que una aplicación Android pueda acceder a Internet y verificar el estado de la red, es obligatorio declarar los permisos correspondientes en el archivo AndroidManifest.xml. Sin estos permisos, el sistema operativo bloqueará cualquier intento de conexión a la red (Desarrolladores de Android, 2023)."
  ),
  ...codeBlock(`<!-- Permisos de red obligatorios -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />`),
  emptyParagraph(),
  normalParagraph(
    "El permiso INTERNET permite a la aplicación abrir sockets de red para comunicarse con servidores remotos. El permiso ACCESS_NETWORK_STATE permite consultar el estado de la conectividad del dispositivo mediante el servicio ConnectivityManager."
  ),

  new Paragraph({
    children: [normalText("2.1.3 Deserialización JSON con JSONObject y JSONArray", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "La serialización es el proceso de convertir un objeto en un formato que pueda ser almacenado o transmitido, mientras que la deserialización es el proceso inverso: reconstruir el objeto a partir de los datos serializados. En el contexto de APIs REST, el formato más utilizado es JSON (JavaScript Object Notation), un formato ligero y legible tanto por humanos como por máquinas (Moreno, 2021)."
  ),
  normalParagraph(
    "La API de mindicador.cl devuelve una respuesta JSON con la siguiente estructura:"
  ),
  ...codeBlock(`{
  "version": "1.7.0",
  "autor": "mindicador.cl",
  "codigo": "bitcoin",
  "nombre": "Bitcoin",
  "unidad_medida": "Dólar",
  "serie": [
    {"fecha": "2026-02-06T03:00:00.000Z", "valor": 70520.32},
    {"fecha": "2026-02-02T03:00:00.000Z", "valor": 78679.78}
  ]
}`),
  emptyParagraph(),
  normalParagraph(
    "Para deserializar esta respuesta, se utilizan las clases JSONObject y JSONArray del paquete org.json, incluidas de forma nativa en Android:"
  ),
  ...codeBlock(`private fun parseJsonResponse(jsonString: String): List<BitcoinItem> {
    val items = mutableListOf<BitcoinItem>()
    val jsonObject = JSONObject(jsonString)
    val serieArray = jsonObject.getJSONArray("serie")

    for (i in 0 until serieArray.length()) {
        val item = serieArray.getJSONObject(i)
        val fecha = item.getString("fecha")
        val valor = item.getDouble("valor")
        items.add(BitcoinItem(fecha, valor))
    }
    return items
}`),
  emptyParagraph(),
  normalParagraph(
    "El proceso de deserialización consiste en: (1) crear un JSONObject a partir de la cadena de texto completa, (2) extraer el JSONArray \"serie\" que contiene los registros históricos, (3) iterar sobre cada elemento del arreglo para obtener los valores de \"fecha\" y \"valor\", y (4) crear objetos BitcoinItem (data class de Kotlin) con estos datos."
  ),

  new Paragraph({
    children: [normalText("2.1.4 Verificación del Estado de la Red", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Antes de realizar cualquier operación de red, es una buena práctica verificar si el dispositivo cuenta con una conexión activa. Esto se logra mediante el servicio ConnectivityManager y la clase NetworkCapabilities, que permiten determinar el tipo de conexión disponible (WiFi, datos celulares o Ethernet) (IACC, 2023)."
  ),
  ...codeBlock(`object NetworkUtils {
    fun isNetworkAvailable(context: Context): Boolean {
        val connectivityManager = context.getSystemService(
            Context.CONNECTIVITY_SERVICE
        ) as ConnectivityManager
        val network = connectivityManager.activeNetwork ?: return false
        val capabilities = connectivityManager
            .getNetworkCapabilities(network) ?: return false
        return capabilities.hasTransport(
            NetworkCapabilities.TRANSPORT_WIFI
        ) || capabilities.hasTransport(
            NetworkCapabilities.TRANSPORT_CELLULAR
        ) || capabilities.hasTransport(
            NetworkCapabilities.TRANSPORT_ETHERNET
        )
    }
}`),
  emptyParagraph(),
  normalParagraph(
    "Esta verificación se realiza antes de ejecutar el AsyncTask en la MainActivity. Si no hay conexión disponible, se muestra un mensaje de error al usuario sin intentar la petición HTTP, evitando así tiempos de espera innecesarios y mejorando la experiencia del usuario."
  ),

  new Paragraph({
    children: [normalText("2.1.5 Operaciones Lentas y Segundo Plano", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Las operaciones de red son consideradas \"operaciones lentas\" (long-running operations) porque dependen de factores externos como la velocidad de Internet, la disponibilidad del servidor y el tamaño de la respuesta. Android prohíbe estrictamente ejecutar estas operaciones en el hilo principal (UI Thread), ya que bloquearían la interfaz de usuario y provocarían un error de tipo NetworkOnMainThreadException (Desarrolladores de Android, 2023)."
  ),
  normalParagraph(
    "Por esta razón, en la aplicación MY WALLET, la consulta a la API de Bitcoin se ejecuta en un hilo secundario mediante AsyncTask, lo cual se detalla en la siguiente sección."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// PREGUNTA 2: Hilos y AsyncTask
// ============================================================
const pregunta2 = [
  subHeading("2.2 Pregunta 2: Hilos y AsyncTask"),
  normalParagraph(
    "\"Emplea en su totalidad los hilos y/o Async Task en un contexto determinado para el manejo de operaciones de red.\"",
    { italics: true }
  ),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.2.1 Concepto de Hilos (Threads) en Android", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 200, after: 200 },
  }),
  normalParagraph(
    "Un hilo (Thread) es la unidad más pequeña de procesamiento que puede ser programada por un sistema operativo. En Android, existe un hilo principal llamado UI Thread o Main Thread, que es responsable de dibujar la interfaz de usuario y manejar las interacciones del usuario. Cualquier operación que tome más de unos pocos milisegundos debe ejecutarse en un hilo secundario (background thread) para evitar que la interfaz se congele (Desarrolladores de Android, 2023)."
  ),
  normalParagraph(
    "Android ofrece varias alternativas para ejecutar operaciones en segundo plano: Thread (clase base de Java), AsyncTask (clase de conveniencia de Android), Coroutines (solución moderna de Kotlin) y ExecutorService. En este proyecto, se utiliza AsyncTask por ser una de las soluciones más didácticas y ampliamente documentadas para operaciones de red."
  ),

  new Paragraph({
    children: [normalText("2.2.2 AsyncTask: Estructura y Fases", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "AsyncTask es una clase abstracta de Android que facilita la ejecución de operaciones en segundo plano y la publicación de resultados en el hilo principal. Se define con tres tipos genéricos: Params (tipo de los parámetros de entrada), Progress (tipo del progreso) y Result (tipo del resultado). Sus cuatro fases principales son (Desarrolladores de Android, 2023):"
  ),

  new Paragraph({
    children: [normalText("Tabla 1.", { bold: true, italics: true, size: FONT_SMALL }),
               normalText(" Fases del ciclo de vida de AsyncTask.", { italics: true, size: FONT_SMALL })],
    spacing: { before: 200, after: 100 },
  }),
  new Table({
    rows: [
      new TableRow({
        children: [
          tableHeaderCell("Fase"),
          tableHeaderCell("Hilo de Ejecución"),
          tableHeaderCell("Descripción"),
        ],
      }),
      new TableRow({
        children: [
          tableCell("onPreExecute()"),
          tableCell("Hilo principal (UI)"),
          tableCell("Se ejecuta antes de iniciar la tarea. Ideal para mostrar un ProgressBar o indicador de carga al usuario."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("doInBackground()"),
          tableCell("Hilo secundario"),
          tableCell("Ejecuta la operación lenta en segundo plano. Aquí se realiza la conexión HTTP y la deserialización JSON. No debe acceder a elementos de la UI."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("onProgressUpdate()"),
          tableCell("Hilo principal (UI)"),
          tableCell("Permite actualizar el progreso en la UI durante la ejecución en segundo plano. Se invoca mediante publishProgress()."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("onPostExecute()"),
          tableCell("Hilo principal (UI)"),
          tableCell("Se ejecuta después de completar doInBackground(). Recibe el resultado y puede actualizar la interfaz de usuario con los datos obtenidos."),
        ],
      }),
    ],
    width: { size: 100, type: WidthType.PERCENTAGE },
  }),
  sourceNote(),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.2.3 Implementación de BitcoinApiTask", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "La clase BitcoinApiTask hereda de AsyncTask<String, Void, List<BitcoinItem>?> y encapsula toda la lógica de consulta a la API de Bitcoin. Recibe como parámetros de entrada la URL de la API (String), no reporta progreso intermedio (Void), y retorna una lista de BitcoinItem o null en caso de error."
  ),
  ...codeBlock(`@Suppress("DEPRECATION")
class BitcoinApiTask(
    private val onPreExecuteCallback: () -> Unit,
    private val onPostExecuteCallback: (List<BitcoinItem>?) -> Unit
) : AsyncTask<String, Void, List<BitcoinItem>?>() {

    override fun onPreExecute() {
        super.onPreExecute()
        Log.i(TAG, "Iniciando consulta a API de Bitcoin...")
        onPreExecuteCallback() // Muestra ProgressBar
    }

    override fun doInBackground(vararg params: String?)
        : List<BitcoinItem>? {
        val url = URL(params[0])
        val connection = url.openConnection() as HttpURLConnection
        connection.requestMethod = "GET"
        // ... conexión HTTP y deserialización ...
        return parseJsonResponse(response)
    }

    override fun onPostExecute(result: List<BitcoinItem>?) {
        super.onPostExecute(result)
        Log.i(TAG, "Datos recibidos: \${result?.size} registros")
        onPostExecuteCallback(result) // Actualiza ListView
    }
}`),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.2.4 ¿Por qué las operaciones de red NO pueden ejecutarse en el hilo principal?", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Android implementa una política estricta que prohíbe las operaciones de red en el hilo principal desde la versión 3.0 (API 11). Si se intenta realizar una conexión HTTP en el UI Thread, el sistema lanza una excepción NetworkOnMainThreadException. Esta restricción existe porque:"
  ),
  bulletPoint("El hilo principal es responsable de dibujar la interfaz a 60 FPS (cada frame tiene ~16ms)."),
  bulletPoint("Una operación de red puede tomar desde milisegundos hasta varios segundos, dependiendo de la velocidad de Internet."),
  bulletPoint("Si el hilo principal se bloquea más de 5 segundos, Android muestra un diálogo ANR (Application Not Responding) al usuario."),
  bulletPoint("Las operaciones bloqueantes degradan severamente la experiencia del usuario y pueden provocar que el sistema cierre la aplicación."),
  emptyParagraph(),
  normalParagraph(
    "Por estas razones, el uso de AsyncTask o hilos secundarios es obligatorio para cualquier operación de red, acceso a bases de datos, lectura de archivos grandes u otras operaciones que puedan tomar un tiempo significativo."
  ),

  new Paragraph({
    children: [normalText("2.2.5 Flujo completo de la operación", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "El flujo completo de obtención de datos en la aplicación MY WALLET es el siguiente:"
  ),
  bulletPoint("1. El usuario abre la aplicación o presiona el botón \"ACTUALIZAR\"."),
  bulletPoint("2. Se verifica la conexión de red mediante NetworkUtils.isNetworkAvailable()."),
  bulletPoint("3. Si hay red disponible, se crea y ejecuta una instancia de BitcoinApiTask."),
  bulletPoint("4. onPreExecute(): Se muestra el ProgressBar y se deshabilita el botón de actualizar."),
  bulletPoint("5. doInBackground(): Se conecta a https://mindicador.cl/api/bitcoin, se lee la respuesta JSON y se deserializa en una lista de BitcoinItem."),
  bulletPoint("6. onPostExecute(): Se oculta el ProgressBar, se crea un BitcoinAdapter con los datos y se asigna al ListView."),
  bulletPoint("7. El ListView muestra cada cotización con la fecha formateada y el valor en USD."),
  emptyParagraph(),
  normalParagraph(
    "Todo este proceso se registra mediante Logcat con las etiquetas correspondientes (BitcoinApiTask, MainActivity, NetworkUtils), permitiendo una trazabilidad completa durante la depuración."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// PREGUNTA 3: SharedPreferences y SplashScreen
// ============================================================
const pregunta3 = [
  subHeading("2.3 Pregunta 3: SharedPreferences y SplashScreen"),
  normalParagraph(
    "\"Utiliza totalmente el Shared Preferences y SplashScreen considerando la añadidura de valores, cerrar sesión, borrar y leer con el propósito de implementarlo en el resguardo de preferencias de usuario.\"",
    { italics: true }
  ),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.3.1 SharedPreferences: Concepto y Almacenamiento", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 200, after: 200 },
  }),
  normalParagraph(
    "SharedPreferences es un mecanismo de almacenamiento persistente de Android que permite guardar y recuperar pares clave-valor de tipos primitivos (String, Int, Boolean, Float, Long y Set<String>). Los datos se almacenan internamente en archivos XML en el directorio privado de la aplicación (/data/data/<paquete>/shared_prefs/), lo que garantiza que solo la propia aplicación puede acceder a ellos cuando se utiliza MODE_PRIVATE (Desarrolladores de Android, 2023)."
  ),
  normalParagraph(
    "En la aplicación MY WALLET, SharedPreferences se utiliza para persistir la sesión del usuario, almacenando el nombre de usuario y un indicador booleano que señala si existe una sesión activa."
  ),

  new Paragraph({
    children: [normalText("2.3.2 Operaciones con SharedPreferences", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Las operaciones fundamentales con SharedPreferences implementadas en la aplicación son:"
  ),

  new Paragraph({
    children: [normalText("Tabla 2.", { bold: true, italics: true, size: FONT_SMALL }),
               normalText(" Operaciones de SharedPreferences implementadas en MY WALLET.", { italics: true, size: FONT_SMALL })],
    spacing: { before: 200, after: 100 },
  }),
  new Table({
    rows: [
      new TableRow({
        children: [
          tableHeaderCell("Operación"),
          tableHeaderCell("Método"),
          tableHeaderCell("Uso en la Aplicación"),
        ],
      }),
      new TableRow({
        children: [
          tableCell("Obtener instancia"),
          tableCell("getSharedPreferences(name, mode)"),
          tableCell("Se obtiene la instancia con nombre \"MyWalletPrefs\" y modo MODE_PRIVATE."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("Escribir valores"),
          tableCell("edit().putString() / putBoolean()"),
          tableCell("Se guarda el nombre de usuario (putString) y el estado de sesión (putBoolean)."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("Leer valores"),
          tableCell("getString() / getBoolean()"),
          tableCell("Se lee el nombre para \"Bienvenido\" y el estado para verificar sesión activa."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("Borrar todo"),
          tableCell("edit().clear().apply()"),
          tableCell("Se limpian todas las preferencias al cerrar sesión."),
        ],
      }),
      new TableRow({
        children: [
          tableCell("Aplicar cambios"),
          tableCell("apply() / commit()"),
          tableCell("Se usa apply() para guardar de forma asíncrona (no bloquea el UI Thread)."),
        ],
      }),
    ],
    width: { size: 100, type: WidthType.PERCENTAGE },
  }),
  sourceNote(),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.3.3 Guardar Sesión (Escritura en SharedPreferences)", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "Cuando el usuario ingresa credenciales válidas en LoginActivity, se almacena la sesión en SharedPreferences:"
  ),
  ...codeBlock(`private fun saveSession(username: String) {
    val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    prefs.edit().apply {
        putString(KEY_USERNAME, username)    // Guarda nombre
        putBoolean(KEY_IS_LOGGED_IN, true)   // Marca sesión activa
        apply()  // Guarda de forma asíncrona
    }
}`),
  emptyParagraph(),
  normalParagraph(
    "El método edit() obtiene un Editor de SharedPreferences. putString() almacena el nombre de usuario con la clave \"username\", y putBoolean() almacena true con la clave \"isLoggedIn\". Finalmente, apply() persiste los cambios de forma asíncrona en disco, lo cual es preferible a commit() porque no bloquea el hilo de ejecución."
  ),

  new Paragraph({
    children: [normalText("2.3.4 Leer Sesión y Persistencia", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "La persistencia de sesión se implementa en el SplashActivity, donde se verifica al iniciar la aplicación si existe una sesión activa:"
  ),
  ...codeBlock(`private fun checkSessionAndNavigate() {
    val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val isLoggedIn = prefs.getBoolean(KEY_IS_LOGGED_IN, false)

    if (isLoggedIn) {
        // Sesión activa: ir directo a MainActivity
        startActivity(Intent(this, MainActivity::class.java))
    } else {
        // Sin sesión: mostrar pantalla de login
        startActivity(Intent(this, LoginActivity::class.java))
    }
    finish()
}`),
  emptyParagraph(),
  normalParagraph(
    "De esta manera, si el usuario ya se autenticó previamente, al reabrir la aplicación no se le solicitan nuevamente las credenciales, sino que se dirige directamente a la pantalla principal. El método getBoolean() retorna el valor almacenado o el valor por defecto (false) si la clave no existe."
  ),
  normalParagraph(
    "En la MainActivity, el nombre de usuario se recupera para mostrar el mensaje de bienvenida personalizado:"
  ),
  ...codeBlock(`private fun loadUsername() {
    val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    val username = prefs.getString(KEY_USERNAME, "") ?: ""
    tvWelcome.text = getString(R.string.welcome_message, username)
    // Resultado: "Bienvenido: admin"
}`),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("2.3.5 Cerrar Sesión (Borrado de SharedPreferences)", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "El cierre de sesión limpia completamente las SharedPreferences y redirige al usuario a la pantalla de login:"
  ),
  ...codeBlock(`private fun logout() {
    val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    prefs.edit().clear().apply()  // Borra TODOS los valores

    val intent = Intent(this, LoginActivity::class.java)
    intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                   Intent.FLAG_ACTIVITY_CLEAR_TASK
    startActivity(intent)
    finish()
}`),
  emptyParagraph(),
  normalParagraph(
    "El método clear() elimina todas las claves almacenadas en las SharedPreferences. Los flags FLAG_ACTIVITY_NEW_TASK y FLAG_ACTIVITY_CLEAR_TASK aseguran que se limpie la pila de actividades, impidiendo que el usuario pueda volver a la pantalla principal presionando el botón de retroceso."
  ),

  new Paragraph({
    children: [normalText("2.3.6 SplashScreen con AndroidX Core SplashScreen", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph(
    "La implementación del SplashScreen utiliza la dependencia oficial androidx.core:core-splashscreen:1.0.1, que proporciona una API compatible con versiones anteriores de Android. La configuración se realiza en el archivo themes.xml mediante el estilo Theme.MyWallet.Splash (Desarrolladores de Android, 2023):"
  ),
  ...codeBlock(`<!-- themes.xml -->
<style name="Theme.MyWallet.Splash" parent="Theme.SplashScreen">
    <item name="windowSplashScreenBackground">
        @color/splash_background
    </item>
    <item name="windowSplashScreenAnimatedIcon">
        @drawable/ic_bitcoin
    </item>
    <item name="windowSplashScreenAnimationDuration">
        1000
    </item>
    <item name="postSplashScreenTheme">
        @style/Theme.Matias_Poblete_20260209
    </item>
</style>`),
  emptyParagraph(),
  normalParagraph(
    "El atributo windowSplashScreenBackground define el color de fondo del splash (azul oscuro #1A1A2E). windowSplashScreenAnimatedIcon establece el ícono que se muestra (vector drawable de Bitcoin). windowSplashScreenAnimationDuration define la duración de la animación (1000ms). Y postSplashScreenTheme indica el tema que se aplicará después del splash."
  ),
  normalParagraph(
    "En el SplashActivity, se instala el splash screen llamando a installSplashScreen() antes de super.onCreate(), y se controla su duración mediante setKeepOnScreenCondition():"
  ),
  ...codeBlock(`class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        var keepSplash = true
        splashScreen.setKeepOnScreenCondition { keepSplash }

        Handler(Looper.getMainLooper()).postDelayed({
            keepSplash = false
            checkSessionAndNavigate()
        }, 2000L) // 2 segundos de splash
    }
}`),
  emptyParagraph(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// EVIDENCIAS
// ============================================================
const evidencias = [
  heading("3. EVIDENCIAS DE FUNCIONAMIENTO"),
  normalParagraph(
    "A continuación se presentan las capturas de pantalla que evidencian el correcto funcionamiento de la aplicación MY WALLET. Cada figura incluye una descripción técnica detallada de los componentes observados."
  ),
  emptyParagraph(),

  ...figurePlaceholder(1,
    "SplashScreen de la aplicación MY WALLET. Se observa la pantalla de bienvenida implementada mediante la dependencia androidx.core:core-splashscreen:1.0.1, configurada en themes.xml con el estilo Theme.MyWallet.Splash. Muestra el ícono vectorial de Bitcoin (ic_bitcoin.xml) centrado sobre un fondo de gradiente oscuro (#1A1A2E a #16213E), un título \"MY WALLET\" en color naranja Bitcoin (#F7931A) y un ProgressBar con tinte naranja. La pantalla se mantiene visible durante 2 segundos antes de verificar el estado de sesión en SharedPreferences."
  ),

  ...figurePlaceholder(2,
    "Pantalla de Login de MY WALLET con campos vacíos. Se muestra la interfaz implementada en LoginActivity usando ConstraintLayout. Incluye el ícono de Bitcoin en la parte superior, el título \"Iniciar Sesión\" en color naranja (#F7931A), dos EditText con fondo personalizado (edit_text_background.xml) con bordes redondeados de 12dp y borde naranja, y un botón \"INGRESAR\" con fondo ripple (btn_background.xml). Los campos utilizan inputType=\"text\" e inputType=\"textPassword\" respectivamente para la correcta entrada de datos."
  ),

  ...figurePlaceholder(3,
    "Validación de campos vacíos en LoginActivity. Se observa un AlertDialog de Material Design que muestra el mensaje \"Por favor, completa todos los campos\" cuando el usuario intenta ingresar sin completar los campos de usuario y/o contraseña. Esta validación se implementa verificando si username.isEmpty() || password.isEmpty() antes de procesar las credenciales. El diálogo incluye un botón \"Aceptar\" para cerrarlo."
  ),

  ...figurePlaceholder(4,
    "Pantalla principal (MainActivity) con mensaje de bienvenida personalizado. Se observa el header con el ícono de billetera (ic_wallet.xml), el mensaje \"Bienvenido: admin\" obtenido desde SharedPreferences mediante getString(KEY_USERNAME, \"\"), el título \"Cotización Bitcoin\" y los botones \"CERRAR SESIÓN\" (fondo rojo #CF6679) y \"ACTUALIZAR\" (fondo naranja #F7931A). El nombre del usuario se muestra dinámicamente utilizando getString(R.string.welcome_message, username) con formato \"Bienvenido: %1$s\"."
  ),

  ...figurePlaceholder(5,
    "Lista de cotizaciones de Bitcoin cargada desde la API de mindicador.cl. Se muestra el ListView poblado con datos obtenidos mediante BitcoinApiTask (AsyncTask) desde la URL https://mindicador.cl/api/bitcoin. Cada ítem muestra la fecha formateada (dd/MM/yyyy) y el valor en USD, renderizados por BitcoinAdapter usando el layout item_bitcoin.xml. El adaptador implementa el patrón ViewHolder para optimizar el rendimiento del scroll."
  ),

  ...figurePlaceholder(6,
    "Indicador de carga (ProgressBar) durante la consulta a la API. Se observa el ProgressBar circular con tinte naranja (indeterminateTint=#F7931A) y el texto \"Cargando datos…\" mostrados durante la ejecución del AsyncTask. Estos elementos se hacen visibles en el callback onPreExecuteCallback y se ocultan en onPostExecuteCallback. El botón ACTUALIZAR se deshabilita durante la carga para evitar peticiones duplicadas."
  ),

  ...figurePlaceholder(7,
    "Diálogo de confirmación de cierre de sesión. Se muestra el AlertDialog con el título \"Cerrar Sesión\" y el mensaje \"¿Estás seguro de que deseas cerrar sesión?\", con botones \"Sí\" y \"No\". Al confirmar, se ejecuta prefs.edit().clear().apply() para limpiar todas las SharedPreferences y se redirige al LoginActivity con flags FLAG_ACTIVITY_NEW_TASK | FLAG_ACTIVITY_CLEAR_TASK para limpiar la pila de actividades."
  ),

  ...figurePlaceholder(8,
    "Registros de Logcat mostrando la trazabilidad completa de la aplicación. Se observan los logs con etiquetas BitcoinApiTask, MainActivity, LoginActivity, SplashActivity y NetworkUtils, registrando cada etapa del ciclo de vida (onCreate, onResume, onPause, onDestroy), las operaciones de SharedPreferences (guardar sesión, leer sesión, clear), las fases del AsyncTask (onPreExecute, doInBackground, onPostExecute) y la deserialización del JSON."
  ),

  ...figurePlaceholder(9,
    "Verificación de persistencia de sesión. Se muestra la aplicación reabierta después de cerrarla completamente, accediendo directamente a la MainActivity sin pasar por el LoginActivity. Esto demuestra que el SplashActivity verifica exitosamente el valor getBoolean(KEY_IS_LOGGED_IN, false) desde SharedPreferences, y al encontrar true, redirige al usuario directamente a la pantalla principal."
  ),

  ...figurePlaceholder(10,
    "Estructura del proyecto en Android Studio. Se muestra el árbol de archivos completo del proyecto Matias_Poblete_20260209, incluyendo los paquetes Kotlin (SplashActivity.kt, LoginActivity.kt, MainActivity.kt, BitcoinApiTask.kt, BitcoinAdapter.kt, BitcoinItem.kt, NetworkUtils.kt), los layouts XML, los drawables vectoriales, los archivos de configuración (AndroidManifest.xml, build.gradle.kts) y los recursos de valores (colors.xml, strings.xml, themes.xml)."
  ),

  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// ESTRUCTURA DEL PROYECTO
// ============================================================
const estructura = [
  heading("4. ESTRUCTURA DEL PROYECTO"),
  normalParagraph(
    "A continuación se presenta la estructura completa del proyecto Android MY WALLET, con una descripción del propósito de cada archivo principal."
  ),
  emptyParagraph(),
  new Paragraph({
    children: [normalText("Tabla 3.", { bold: true, italics: true, size: FONT_SMALL }),
               normalText(" Estructura de archivos del proyecto MY WALLET.", { italics: true, size: FONT_SMALL })],
    spacing: { before: 200, after: 100 },
  }),
  new Table({
    rows: [
      new TableRow({
        children: [
          tableHeaderCell("Archivo"),
          tableHeaderCell("Descripción"),
        ],
      }),
      new TableRow({ children: [tableCell("SplashActivity.kt"), tableCell("Pantalla de bienvenida. Instala el SplashScreen y verifica la sesión del usuario en SharedPreferences para redirigir a Login o Main.")] }),
      new TableRow({ children: [tableCell("LoginActivity.kt"), tableCell("Pantalla de inicio de sesión. Valida credenciales, guarda la sesión con putString() y putBoolean() en SharedPreferences.")] }),
      new TableRow({ children: [tableCell("MainActivity.kt"), tableCell("Pantalla principal. Muestra el mensaje de bienvenida, la lista de cotizaciones Bitcoin y los botones de actualizar y cerrar sesión.")] }),
      new TableRow({ children: [tableCell("BitcoinApiTask.kt"), tableCell("AsyncTask que ejecuta la conexión HTTP a la API de mindicador.cl en segundo plano y deserializa el JSON.")] }),
      new TableRow({ children: [tableCell("BitcoinAdapter.kt"), tableCell("Adaptador personalizado (BaseAdapter) para el ListView. Implementa ViewHolder y formatea fechas y valores monetarios.")] }),
      new TableRow({ children: [tableCell("BitcoinItem.kt"), tableCell("Data class que modela un registro de cotización con fecha (String) y valor (Double).")] }),
      new TableRow({ children: [tableCell("NetworkUtils.kt"), tableCell("Objeto utilitario que verifica la disponibilidad de red usando ConnectivityManager y NetworkCapabilities.")] }),
      new TableRow({ children: [tableCell("AndroidManifest.xml"), tableCell("Declaración de permisos (INTERNET, ACCESS_NETWORK_STATE) y registro de las tres Activities.")] }),
      new TableRow({ children: [tableCell("activity_splash.xml"), tableCell("Layout del SplashScreen con ImageView, títulos y ProgressBar usando ConstraintLayout.")] }),
      new TableRow({ children: [tableCell("activity_login.xml"), tableCell("Layout del login con EditText para usuario/contraseña y botón de ingreso.")] }),
      new TableRow({ children: [tableCell("activity_main.xml"), tableCell("Layout principal con header, ListView, ProgressBar y botones de acción.")] }),
      new TableRow({ children: [tableCell("item_bitcoin.xml"), tableCell("Layout de cada ítem del ListView con ícono, fecha y valor.")] }),
      new TableRow({ children: [tableCell("themes.xml"), tableCell("Definición de temas: Theme.MyWallet.Splash para el SplashScreen y tema base Material3.")] }),
      new TableRow({ children: [tableCell("colors.xml"), tableCell("Paleta de colores de la aplicación: naranja Bitcoin (#F7931A), dorado (#FFD700), azul oscuro (#1A1A2E).")] }),
    ],
    width: { size: 100, type: WidthType.PERCENTAGE },
  }),
  sourceNote(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// CÓDIGO FUENTE
// ============================================================
const codigoFuente = [
  heading("5. CÓDIGO FUENTE"),
  normalParagraph(
    "A continuación se presentan los fragmentos de código fuente más relevantes de la aplicación MY WALLET, con su explicación técnica correspondiente. El código completo se encuentra disponible en el archivo ZIP adjunto."
  ),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("5.1 AndroidManifest.xml", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 200, after: 200 },
  }),
  normalParagraph("Configuración de permisos y registro de Activities:"),
  ...codeBlock(`<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission
        android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:theme="@style/Theme.Matias_Poblete_20260209">

        <activity
            android:name=".SplashActivity"
            android:exported="true"
            android:theme="@style/Theme.MyWallet.Splash">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category
                    android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity android:name=".LoginActivity" />
        <activity android:name=".MainActivity" />
    </application>
</manifest>`),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("5.2 build.gradle.kts (app)", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  normalParagraph("Configuración del módulo con dependencia de SplashScreen:"),
  ...codeBlock(`android {
    namespace = "com.mywallet.app"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.mywallet.app"
        minSdk = 26
        targetSdk = 35
    }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.material)
    implementation(libs.androidx.constraintlayout)
    implementation(libs.androidx.core.splashscreen)
}`),
  emptyParagraph(),

  new Paragraph({
    children: [normalText("5.3 BitcoinItem.kt (Modelo de datos)", { bold: true, color: IACC_GREEN, size: FONT_LARGE })],
    spacing: { before: 300, after: 200 },
  }),
  ...codeBlock(`data class BitcoinItem(
    val fecha: String,
    val valor: Double
)`),
  emptyParagraph(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// CONCLUSIONES
// ============================================================
const conclusiones = [
  heading("6. CONCLUSIONES"),
  normalParagraph(
    "El desarrollo de la aplicación MY WALLET permitió aplicar de manera integral los conceptos fundamentales de acceso a redes de servicio en Android. A través de la implementación de conexiones HTTP con HttpURLConnection, se logró consumir exitosamente la API REST de mindicador.cl para obtener cotizaciones de Bitcoin en tiempo real, demostrando el manejo correcto de peticiones GET, códigos de respuesta y lectura de streams de datos."
  ),
  normalParagraph(
    "La implementación de AsyncTask como mecanismo de ejecución en segundo plano resultó fundamental para comprender la importancia de separar las operaciones de red del hilo principal. Las tres fases utilizadas (onPreExecute, doInBackground y onPostExecute) permitieron crear un flujo claro y organizado: preparación de la UI, ejecución de la operación de red y actualización de la interfaz con los resultados. El uso de Logcat en cada fase proporcionó una trazabilidad completa para la depuración."
  ),
  normalParagraph(
    "El manejo de SharedPreferences demostró ser una herramienta eficaz para la persistencia de datos de sesión. Las operaciones de escritura (putString, putBoolean), lectura (getString, getBoolean), borrado (clear) y aplicación de cambios (apply) se implementaron siguiendo las mejores prácticas recomendadas por la documentación oficial de Android. La persistencia de sesión, que permite al usuario mantener su autenticación entre reinicios de la aplicación, mejora significativamente la experiencia de uso."
  ),
  normalParagraph(
    "Finalmente, la incorporación del SplashScreen mediante la dependencia androidx.core:core-splashscreen brindó una experiencia visual profesional y coherente con la temática de la aplicación. La combinación de todos estos elementos—red, hilos, preferencias y splash—en un proyecto funcional demuestra la capacidad de integrar múltiples conceptos del desarrollo móvil en una aplicación Android completa."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

// ============================================================
// REFERENCIAS BIBLIOGRÁFICAS
// ============================================================
const referencias = [
  heading("7. REFERENCIAS BIBLIOGRÁFICAS"),
  emptyParagraph(),
  referenceEntry("Desarrolladores de Android. (2023). Cómo conectarse a la red. https://developer.android.com/training/basics/network-ops/connecting?hl=es-419"),
  referenceEntry("Desarrolladores de Android. (2023). Descripción general de AsyncTask. https://developer.android.com/reference/android/os/AsyncTask"),
  referenceEntry("Desarrolladores de Android. (2023). Cómo guardar datos de clave-valor (SharedPreferences). https://developer.android.com/training/data-storage/shared-preferences?hl=es-419"),
  referenceEntry("Desarrolladores de Android. (2023). SplashScreen. https://developer.android.com/develop/ui/views/launch/splash-screen?hl=es-419"),
  referenceEntry("Desarrolladores de Android. (2023). HttpURLConnection. https://developer.android.com/reference/java/net/HttpURLConnection"),
  referenceEntry("IACC. (2023). Acceso a redes de servicio. Herramientas de Programación Móvil, Semana 7."),
  referenceEntry("IACC. (2023). Shared Preferences y SplashScreen. Herramientas de Programación Móvil, Semana 7."),
  referenceEntry("Mindicador.cl. (s.f.). API de indicadores económicos de Chile. https://mindicador.cl/"),
  referenceEntry("Moreno, V. (2021). Conexiones de red. En Creación de aplicaciones con Android (pp. 95-110). RA-MA Editorial. https://elibro.net/es/lc/iacc/titulos/222661"),
];

// ============================================================
// GENERAR DOCUMENTO
// ============================================================
const doc = new Document({
  creator: "Matías Poblete",
  title: "Tarea Semana 7 - Acceso a Redes de Servicio",
  description: "Informe académico MY WALLET - Billetera Virtual Bitcoin",
  styles: {
    default: {
      document: {
        run: {
          font: FONT,
          size: FONT_SIZE,
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: {
            width: 12240,
            height: 15840,
          },
          margin: {
            top: 1440,
            right: 1440,
            bottom: 1440,
            left: 1440,
          },
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "IACC - Instituto Profesional | Herramientas de Programación Móvil",
                  font: FONT,
                  size: 16,
                  color: IACC_GREEN,
                  italics: true,
                }),
              ],
              alignment: AlignmentType.RIGHT,
            }),
          ],
        }),
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Matías Poblete - Tarea Semana 7 | Página ",
                  font: FONT,
                  size: 16,
                  color: "888888",
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: FONT,
                  size: 16,
                  color: "888888",
                }),
              ],
              alignment: AlignmentType.CENTER,
            }),
          ],
        }),
      },
      children: [
        ...portada,
        ...indice,
        ...introduccion,
        ...pregunta1,
        ...pregunta2,
        ...pregunta3,
        ...evidencias,
        ...estructura,
        ...codigoFuente,
        ...conclusiones,
        ...referencias,
      ],
    },
  ],
});

// Generar archivo
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync("Tarea_Semana7_Matias_Poblete.docx", buffer);
console.log("✅ Informe generado exitosamente: Tarea_Semana7_Matias_Poblete.docx");
console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
