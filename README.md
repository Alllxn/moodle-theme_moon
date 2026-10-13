# theme_moon

Tema hijo de Boost para Moodle. En desarrollo activo.

- **Versión:** 0.1.0 alpha
- **Compatibilidad:** Moodle 4.5.0 – 5.0.2
- **Rama activa:** `dev`

## Instalación

1. Copia (o clona) este repositorio en `{moodle_root}/theme/moon/`
2. Accede a Moodle como administrador
3. Ve a Administración del sitio > Apariencia > Temas > Selector de temas
4. Activa **Moon**

## Desarrollo

### Estructura de archivos clave

| Archivo | Función |
|---|---|
| `config.php` | Declaración del tema: herencia, pipeline SCSS, renderer |
| `lib.php` | Funciones SCSS: pre, main, post |
| `settings.php` | Panel de administración del tema |
| `classes/output/core_renderer.php` | Renderer principal (extiende Boost) |
| `scss/pre.scss` | Variables Bootstrap (se aplican antes del preset) |
| `scss/post.scss` | Overrides de componentes (se aplican después del preset) |

### Personalizar estilos

- **Variables Bootstrap** (colores, tipografía, espaciado): edita `scss/pre.scss`
- **Overrides de componentes**: edita `scss/post.scss`
- Tras cualquier cambio en SCSS, limpia las caches de Moodle:

```bash
php admin/cli/purge_caches.php
```

### Sobreescribir un template Mustache

1. Localiza el template original en `theme/boost/templates/` o `lib/templates/`
2. Cópialo a `theme/moon/templates/` manteniendo la misma ruta relativa
3. Modifica el archivo copiado
4. Limpia las caches

### Sobreescribir un renderer

Añade el método en `classes/output/core_renderer.php`, respetando la firma del método padre en `theme_boost\output\core_renderer`.

## Ajustes de administración

Accesibles desde Administración del sitio > Apariencia > Temas > Moon:

- **Preset:** selector de hoja de estilos base (actualmente solo `default`)
- **Color de marca:** color primario del tema
- **SCSS inicial:** variables Bootstrap personalizadas (campo libre)
- **SCSS adicional:** overrides de componentes (campo libre)

## Documentación completa

El documento de desarrollo completo (arquitectura, decisiones técnicas, changelog) está disponible en `docs/` en formato PDF y Word, y como documento vivo en:

https://claude.ai/code/artifact/3e42a185-552f-41d6-bf6a-55e62138c79c

## Licencia

GNU General Public License v3.0 — igual que Moodle.
