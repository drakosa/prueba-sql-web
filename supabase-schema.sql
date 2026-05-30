-- ============================================================
-- Encuesta Curiosa - Esquema de Base de Datos (Supabase)
-- ============================================================
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.
-- ============================================================

-- 1. Crear la tabla principal
CREATE TABLE IF NOT EXISTS respuestas_encuesta (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_participante TEXT NOT NULL,
    comida_favorita TEXT NOT NULL,
    actividad_favorita TEXT NOT NULL,
    fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Habilitar Row Level Security (opcional pero recomendado)
ALTER TABLE respuestas_encuesta ENABLE ROW LEVEL SECURITY;

-- 3. Política: permitir INSERT anónimo (para que cualquiera pueda enviar respuestas)
CREATE POLICY "Permitir insert anonimo"
ON respuestas_encuesta
FOR INSERT
TO anon
WITH CHECK (true);

-- 4. Política: permitir SELECT anónimo (para ver los registros)
CREATE POLICY "Permitir select anonimo"
ON respuestas_encuesta
FOR SELECT
TO anon
USING (true);

-- 5. (Opcional) Política: solo usuarios autenticados pueden eliminar
-- CREATE POLICY "Solo autenticados pueden eliminar"
-- ON respuestas_encuesta
-- FOR DELETE
-- TO authenticated
-- USING (true);

-- ============================================================
-- Nota: Si prefieres desactivar RLS por completo (más simple):
-- ALTER TABLE respuestas_encuesta DISABLE ROW LEVEL SECURITY;
-- ============================================================
