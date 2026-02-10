package com.mywallet.app

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

/**
 * Activity de bienvenida (SplashScreen) de la aplicación MY WALLET.
 *
 * Utiliza la dependencia androidx.core:core-splashscreen para mostrar una pantalla
 * de presentación con el ícono de Bitcoin. Después de un breve tiempo, verifica
 * el estado de sesión en SharedPreferences para determinar a qué pantalla redirigir:
 * - Si el usuario ya está logueado -> MainActivity
 * - Si no está logueado -> LoginActivity
 */
@SuppressLint("CustomSplashScreen")
class SplashActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "SplashActivity"
        private const val SPLASH_DELAY = 2000L
        private const val PREFS_NAME = "MyWalletPrefs"
        private const val KEY_IS_LOGGED_IN = "isLoggedIn"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        // Instalar el SplashScreen antes de llamar a super.onCreate
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)
        Log.i(TAG, "onCreate: SplashActivity iniciada")

        setContentView(R.layout.activity_splash)

        // Mantener el splash visible mientras se procesa
        var keepSplash = true
        splashScreen.setKeepOnScreenCondition { keepSplash }

        Handler(Looper.getMainLooper()).postDelayed({
            keepSplash = false
            checkSessionAndNavigate()
        }, SPLASH_DELAY)
    }

    /**
     * Verifica si el usuario tiene una sesión activa mediante SharedPreferences.
     * Redirige a MainActivity si ya está logueado, o a LoginActivity si no lo está.
     */
    private fun checkSessionAndNavigate() {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val isLoggedIn = prefs.getBoolean(KEY_IS_LOGGED_IN, false)

        Log.i(TAG, "checkSessionAndNavigate: isLoggedIn=$isLoggedIn")

        if (isLoggedIn) {
            Log.i(TAG, "checkSessionAndNavigate: Usuario ya logueado, redirigiendo a MainActivity")
            startActivity(Intent(this, MainActivity::class.java))
        } else {
            Log.i(TAG, "checkSessionAndNavigate: No hay sesión activa, redirigiendo a LoginActivity")
            startActivity(Intent(this, LoginActivity::class.java))
        }
        finish()
        Log.d(TAG, "checkSessionAndNavigate: SplashActivity finalizada")
    }

    override fun onResume() {
        super.onResume()
        Log.d(TAG, "onResume: SplashActivity en primer plano")
    }

    override fun onPause() {
        super.onPause()
        Log.d(TAG, "onPause: SplashActivity en segundo plano")
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "onDestroy: SplashActivity destruida")
    }
}
