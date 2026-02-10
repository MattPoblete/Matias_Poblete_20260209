package com.mywallet.app

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.EditText
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity

/**
 * Activity de inicio de sesión de la aplicación MY WALLET.
 *
 * Permite al usuario ingresar sus credenciales (usuario y contraseña).
 * Valida los campos de entrada y, si son correctos, almacena la sesión
 * en SharedPreferences para persistirla entre reinicios de la aplicación.
 *
 * Credenciales válidas: usuario "admin", contraseña "1234"
 */
class LoginActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "LoginActivity"
        private const val PREFS_NAME = "MyWalletPrefs"
        private const val KEY_USERNAME = "username"
        private const val KEY_IS_LOGGED_IN = "isLoggedIn"
        private const val VALID_USER = "admin"
        private const val VALID_PASS = "1234"
    }

    private lateinit var etUsername: EditText
    private lateinit var etPassword: EditText
    private lateinit var btnLogin: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.i(TAG, "onCreate: LoginActivity iniciada")

        setContentView(R.layout.activity_login)

        // Inicializar vistas
        etUsername = findViewById(R.id.etUsername)
        etPassword = findViewById(R.id.etPassword)
        btnLogin = findViewById(R.id.btnLogin)

        Log.d(TAG, "onCreate: Vistas inicializadas correctamente")

        // Configurar listener del botón de login
        btnLogin.setOnClickListener {
            Log.d(TAG, "onClick: Botón de login presionado")
            attemptLogin()
        }
    }

    /**
     * Intenta realizar el inicio de sesión.
     * Primero valida que los campos no estén vacíos, luego verifica
     * las credenciales contra los valores esperados.
     */
    private fun attemptLogin() {
        val username = etUsername.text.toString().trim()
        val password = etPassword.text.toString().trim()

        Log.d(TAG, "attemptLogin: Intentando login con usuario='$username'")

        // Validación de campos vacíos
        if (username.isEmpty() || password.isEmpty()) {
            Log.w(TAG, "attemptLogin: Campos vacíos detectados")
            showErrorDialog(getString(R.string.error_empty_fields))
            return
        }

        // Validación de credenciales
        if (username == VALID_USER && password == VALID_PASS) {
            Log.i(TAG, "attemptLogin: Credenciales válidas para usuario '$username'")
            saveSession(username)
            navigateToMain()
        } else {
            Log.w(TAG, "attemptLogin: Credenciales inválidas para usuario '$username'")
            showErrorDialog(getString(R.string.error_invalid_credentials))
        }
    }

    /**
     * Guarda la sesión del usuario en SharedPreferences.
     * Almacena el nombre de usuario y un flag booleano indicando que la sesión está activa.
     * Utiliza apply() para guardar de forma asíncrona.
     *
     * @param username Nombre de usuario a guardar
     */
    private fun saveSession(username: String) {
        Log.d(TAG, "saveSession: Guardando sesión para usuario '$username'")

        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().apply {
            putString(KEY_USERNAME, username)
            putBoolean(KEY_IS_LOGGED_IN, true)
            apply()
        }

        Log.i(TAG, "saveSession: Sesión guardada exitosamente en SharedPreferences")
        Log.d(TAG, "saveSession: KEY_USERNAME='$username', KEY_IS_LOGGED_IN=true")
    }

    /**
     * Navega a la pantalla principal (MainActivity) y finaliza LoginActivity
     * para que el usuario no pueda volver atrás con el botón de retroceso.
     */
    private fun navigateToMain() {
        Log.i(TAG, "navigateToMain: Redirigiendo a MainActivity")
        val intent = Intent(this, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        startActivity(intent)
        finish()
    }

    /**
     * Muestra un diálogo de error con el mensaje proporcionado.
     * Utiliza AlertDialog de Material Design.
     *
     * @param message Mensaje de error a mostrar
     */
    private fun showErrorDialog(message: String) {
        Log.d(TAG, "showErrorDialog: Mostrando diálogo de error: '$message'")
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
        Log.d(TAG, "onResume: LoginActivity en primer plano")
    }

    override fun onPause() {
        super.onPause()
        Log.d(TAG, "onPause: LoginActivity en segundo plano")
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "onDestroy: LoginActivity destruida")
    }
}
