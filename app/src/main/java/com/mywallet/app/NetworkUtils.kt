package com.mywallet.app

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.util.Log

/**
 * Utilidad para verificar el estado de la conexión de red del dispositivo.
 * Utiliza ConnectivityManager y NetworkCapabilities para determinar si
 * existe una conexión activa a Internet mediante WiFi o datos móviles.
 */
object NetworkUtils {

    private const val TAG = "NetworkUtils"

    /**
     * Verifica si el dispositivo tiene una conexión de red activa.
     * Comprueba tanto conexiones WiFi como de datos celulares utilizando
     * la API moderna de NetworkCapabilities (API 23+).
     *
     * @param context Contexto de la aplicación para acceder al servicio de conectividad
     * @return true si hay conexión disponible (WiFi o celular), false en caso contrario
     */
    fun isNetworkAvailable(context: Context): Boolean {
        Log.d(TAG, "Verificando estado de la red...")

        val connectivityManager =
            context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

        val network = connectivityManager.activeNetwork
        if (network == null) {
            Log.w(TAG, "No hay red activa disponible")
            return false
        }

        val capabilities = connectivityManager.getNetworkCapabilities(network)
        if (capabilities == null) {
            Log.w(TAG, "No se pudieron obtener las capacidades de la red")
            return false
        }

        val isAvailable = capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)

        Log.i(TAG, "Estado de red: ${if (isAvailable) "Conectado" else "Sin conexión"}")
        return isAvailable
    }
}
