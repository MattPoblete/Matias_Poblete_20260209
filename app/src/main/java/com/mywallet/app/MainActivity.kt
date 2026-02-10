package com.mywallet.app

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.Button
import android.widget.ListView
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity

/**
 * Activity principal de la aplicación MY WALLET.
 *
 * Muestra un mensaje de bienvenida con el nombre del usuario obtenido desde SharedPreferences,
 * una lista de cotizaciones de Bitcoin consumidas desde la API de mindicador.cl,
 * un botón para actualizar los datos y un botón para cerrar sesión.
 *
 * La consulta a la API se realiza mediante BitcoinApiTask (AsyncTask) que ejecuta
 * la operación HTTP en un hilo secundario para no bloquear la interfaz de usuario.
 */
class MainActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "MainActivity"
        private const val PREFS_NAME = "MyWalletPrefs"
        private const val KEY_USERNAME = "username"
        private const val KEY_IS_LOGGED_IN = "isLoggedIn"
        private const val BITCOIN_API_URL = "https://mindicador.cl/api/bitcoin"
    }

    private lateinit var tvWelcome: TextView
    private lateinit var tvStatus: TextView
    private lateinit var btnRefresh: Button
    private lateinit var btnLogout: Button
    private lateinit var lvBitcoin: ListView
    private lateinit var progressBar: ProgressBar

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.i(TAG, "onCreate: MainActivity iniciada")

        setContentView(R.layout.activity_main)

        // Inicializar vistas
        tvWelcome = findViewById(R.id.tvWelcome)
        tvStatus = findViewById(R.id.tvStatus)
        btnRefresh = findViewById(R.id.btnRefresh)
        btnLogout = findViewById(R.id.btnLogout)
        lvBitcoin = findViewById(R.id.lvBitcoin)
        progressBar = findViewById(R.id.progressBar)

        Log.d(TAG, "onCreate: Vistas inicializadas correctamente")

        // Mostrar nombre de usuario desde SharedPreferences
        loadUsername()

        // Configurar botón de actualizar
        btnRefresh.setOnClickListener {
            Log.d(TAG, "onClick: Botón actualizar presionado")
            fetchBitcoinData()
        }

        // Configurar botón de cerrar sesión
        btnLogout.setOnClickListener {
            Log.d(TAG, "onClick: Botón cerrar sesión presionado")
            confirmLogout()
        }

        // Cargar datos al iniciar
        fetchBitcoinData()
    }

    /**
     * Obtiene el nombre de usuario almacenado en SharedPreferences
     * y lo muestra en el TextView de bienvenida.
     */
    private fun loadUsername() {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val username = prefs.getString(KEY_USERNAME, "") ?: ""
        Log.d(TAG, "loadUsername: Usuario obtenido de SharedPreferences: '$username'")

        tvWelcome.text = getString(R.string.welcome_message, username)
        Log.i(TAG, "loadUsername: Mensaje de bienvenida mostrado para '$username'")
    }

    /**
     * Realiza la consulta a la API de Bitcoin usando BitcoinApiTask.
     * Primero verifica que haya conexión de red disponible.
     * Muestra un indicador de carga durante la consulta.
     */
    @Suppress("DEPRECATION")
    private fun fetchBitcoinData() {
        Log.i(TAG, "fetchBitcoinData: Iniciando carga de datos de Bitcoin")

        // Verificar conexión de red
        if (!NetworkUtils.isNetworkAvailable(this)) {
            Log.w(TAG, "fetchBitcoinData: No hay conexión de red disponible")
            showErrorDialog(getString(R.string.error_no_network))
            return
        }

        Log.d(TAG, "fetchBitcoinData: Red disponible, iniciando BitcoinApiTask")

        // Ejecutar AsyncTask
        BitcoinApiTask(
            onPreExecuteCallback = {
                Log.d(TAG, "BitcoinApiTask.onPreExecute: Mostrando indicador de carga")
                progressBar.visibility = View.VISIBLE
                tvStatus.visibility = View.VISIBLE
                tvStatus.text = getString(R.string.loading_data)
                btnRefresh.isEnabled = false
            },
            onPostExecuteCallback = { result ->
                progressBar.visibility = View.GONE
                tvStatus.visibility = View.GONE
                btnRefresh.isEnabled = true

                if (result != null && result.isNotEmpty()) {
                    Log.i(TAG, "BitcoinApiTask.onPostExecute: ${result.size} registros recibidos")
                    updateListView(result)
                } else {
                    Log.e(TAG, "BitcoinApiTask.onPostExecute: No se recibieron datos")
                    showErrorDialog(getString(R.string.error_api))
                }
            }
        ).execute(BITCOIN_API_URL)

        Log.d(TAG, "fetchBitcoinData: BitcoinApiTask ejecutada con URL: $BITCOIN_API_URL")
    }

    /**
     * Actualiza el ListView con los datos de Bitcoin recibidos.
     * Crea un nuevo BitcoinAdapter y lo asigna al ListView.
     *
     * @param items Lista de BitcoinItem para mostrar
     */
    private fun updateListView(items: List<BitcoinItem>) {
        Log.d(TAG, "updateListView: Actualizando ListView con ${items.size} elementos")

        val adapter = BitcoinAdapter(this, items)
        lvBitcoin.adapter = adapter

        Log.i(TAG, "updateListView: Adaptador asignado al ListView correctamente")
        Toast.makeText(this, "Se cargaron ${items.size} registros", Toast.LENGTH_SHORT).show()
    }

    /**
     * Muestra un diálogo de confirmación antes de cerrar la sesión.
     */
    private fun confirmLogout() {
        Log.d(TAG, "confirmLogout: Solicitando confirmación de cierre de sesión")
        AlertDialog.Builder(this)
            .setTitle("Cerrar Sesión")
            .setMessage("¿Estás seguro de que deseas cerrar sesión?")
            .setPositiveButton("Sí") { _, _ ->
                logout()
            }
            .setNegativeButton("No") { dialog, _ ->
                dialog.dismiss()
                Log.d(TAG, "confirmLogout: Cierre de sesión cancelado")
            }
            .show()
    }

    /**
     * Cierra la sesión del usuario.
     * Limpia todas las SharedPreferences (clear) y redirige a LoginActivity.
     */
    private fun logout() {
        Log.i(TAG, "logout: Cerrando sesión del usuario")

        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().clear().apply()
        Log.i(TAG, "logout: SharedPreferences limpiadas con clear()")

        val intent = Intent(this, LoginActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        startActivity(intent)
        finish()
        Log.d(TAG, "logout: Redirigido a LoginActivity, MainActivity finalizada")
    }

    /**
     * Muestra un diálogo de error.
     *
     * @param message Mensaje de error a mostrar
     */
    private fun showErrorDialog(message: String) {
        Log.d(TAG, "showErrorDialog: '$message'")
        AlertDialog.Builder(this)
            .setTitle(getString(R.string.error_title))
            .setMessage(message)
            .setPositiveButton(getString(R.string.btn_ok)) { dialog, _ ->
                dialog.dismiss()
            }
            .show()
    }

    override fun onResume() {
        super.onResume()
        Log.d(TAG, "onResume: MainActivity en primer plano")
    }

    override fun onPause() {
        super.onPause()
        Log.d(TAG, "onPause: MainActivity en segundo plano")
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "onDestroy: MainActivity destruida")
    }
}
