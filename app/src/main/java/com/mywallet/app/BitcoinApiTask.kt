package com.mywallet.app

import android.os.AsyncTask
import android.util.Log
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/**
 * AsyncTask para consumir la API de Bitcoin de mindicador.cl en segundo plano.
 *
 * Esta clase hereda de AsyncTask y ejecuta la llamada HTTP fuera del hilo principal
 * para evitar bloquear la interfaz de usuario. Implementa las tres fases principales:
 * - onPreExecute: Preparación antes de la consulta (mostrar indicador de carga)
 * - doInBackground: Ejecución de la petición HTTP y deserialización del JSON
 * - onPostExecute: Actualización de la UI con los datos obtenidos
 *
 * @property onPreExecuteCallback Función que se ejecuta antes de iniciar la consulta
 * @property onPostExecuteCallback Función que recibe la lista de BitcoinItem o null si hubo error
 */
@Suppress("DEPRECATION")
class BitcoinApiTask(
    private val onPreExecuteCallback: () -> Unit,
    private val onPostExecuteCallback: (List<BitcoinItem>?) -> Unit
) : AsyncTask<String, Void, List<BitcoinItem>?>() {

    companion object {
        private const val TAG = "BitcoinApiTask"
        private const val CONNECT_TIMEOUT = 10000
        private const val READ_TIMEOUT = 10000
    }

    /**
     * Se ejecuta en el hilo principal ANTES de iniciar la tarea en segundo plano.
     * Se utiliza para mostrar un indicador de carga al usuario.
     */
    override fun onPreExecute() {
        super.onPreExecute()
        Log.i(TAG, "onPreExecute: Iniciando consulta a API de Bitcoin...")
        onPreExecuteCallback()
    }

    /**
     * Se ejecuta en un hilo secundario (segundo plano).
     * Realiza la conexión HTTP a la API de mindicador.cl y deserializa la respuesta JSON.
     *
     * @param params URL de la API como primer parámetro
     * @return Lista de BitcoinItem con los datos deserializados, o null si ocurrió un error
     */
    override fun doInBackground(vararg params: String?): List<BitcoinItem>? {
        val urlString = params.firstOrNull()
        if (urlString.isNullOrEmpty()) {
            Log.e(TAG, "doInBackground: URL no proporcionada")
            return null
        }

        Log.d(TAG, "doInBackground: Conectando a $urlString")

        var connection: HttpURLConnection? = null
        try {
            val url = URL(urlString)
            connection = url.openConnection() as HttpURLConnection
            connection.requestMethod = "GET"
            connection.connectTimeout = CONNECT_TIMEOUT
            connection.readTimeout = READ_TIMEOUT
            connection.setRequestProperty("Accept", "application/json")

            val responseCode = connection.responseCode
            Log.d(TAG, "doInBackground: Código de respuesta HTTP: $responseCode")

            if (responseCode == HttpURLConnection.HTTP_OK) {
                val response = connection.inputStream.bufferedReader().use { it.readText() }
                Log.d(TAG, "doInBackground: Respuesta recibida (${response.length} caracteres)")
                Log.d(TAG, "doInBackground: Primeros 200 chars: ${response.take(200)}...")
                return parseJsonResponse(response)
            } else {
                Log.e(TAG, "doInBackground: Error HTTP $responseCode")
            }
        } catch (e: Exception) {
            Log.e(TAG, "doInBackground: Error al consultar API: ${e.message}", e)
        } finally {
            connection?.disconnect()
            Log.d(TAG, "doInBackground: Conexión HTTP cerrada")
        }
        return null
    }

    /**
     * Se ejecuta en el hilo principal DESPUÉS de completar doInBackground.
     * Recibe el resultado y lo pasa al callback para actualizar la interfaz de usuario.
     *
     * @param result Lista de BitcoinItem o null si hubo error
     */
    override fun onPostExecute(result: List<BitcoinItem>?) {
        super.onPostExecute(result)
        Log.i(TAG, "onPostExecute: Datos recibidos: ${result?.size ?: 0} registros")
        onPostExecuteCallback(result)
    }

    /**
     * Deserializa la respuesta JSON de la API de mindicador.cl.
     * Extrae el arreglo "serie" del JSON y crea objetos BitcoinItem para cada elemento.
     *
     * Estructura esperada del JSON:
     * {
     *   "version": "1.7.0",
     *   "autor": "mindicador.cl",
     *   "codigo": "bitcoin",
     *   "nombre": "Bitcoin",
     *   "unidad_medida": "Dólar",
     *   "serie": [
     *     {"fecha": "2026-02-06T03:00:00.000Z", "valor": 70520.32},
     *     ...
     *   ]
     * }
     *
     * @param jsonString Cadena JSON completa de la respuesta de la API
     * @return Lista de BitcoinItem con los datos deserializados
     */
    private fun parseJsonResponse(jsonString: String): List<BitcoinItem> {
        Log.d(TAG, "parseJsonResponse: Iniciando deserialización del JSON...")

        val items = mutableListOf<BitcoinItem>()
        val jsonObject = JSONObject(jsonString)

        // Registrar información general de la respuesta
        val version = jsonObject.optString("version", "N/A")
        val nombre = jsonObject.optString("nombre", "N/A")
        val unidadMedida = jsonObject.optString("unidad_medida", "N/A")
        Log.d(TAG, "parseJsonResponse: API versión=$version, indicador=$nombre, unidad=$unidadMedida")

        val serieArray = jsonObject.getJSONArray("serie")
        Log.d(TAG, "parseJsonResponse: Elementos en serie: ${serieArray.length()}")

        for (i in 0 until serieArray.length()) {
            val item = serieArray.getJSONObject(i)
            val fecha = item.getString("fecha")
            val valor = item.getDouble("valor")
            items.add(BitcoinItem(fecha, valor))
            Log.d(TAG, "parseJsonResponse: Item $i -> fecha=$fecha, valor=$valor")
        }

        Log.i(TAG, "parseJsonResponse: JSON deserializado exitosamente: ${items.size} elementos")
        return items
    }
}
