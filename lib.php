<?php
defined('MOODLE_INTERNAL') || die();

function theme_moon_get_main_scss_content($theme) {
    global $CFG;

    $scss = '';

    // Load the selected preset.
    $preset = $theme->settings->preset ?? 'default';
    $presetfile = $CFG->dirroot . '/theme/moon/scss/preset/' . $preset . '.scss';

    if (is_readable($presetfile)) {
        $scss .= file_get_contents($presetfile);
    } else {
        $scss .= file_get_contents($CFG->dirroot . '/theme/boost/scss/preset/default.scss');
    }

    return $scss;
}

function theme_moon_get_pre_scss($theme) {
    global $CFG;
    $scss = '';

    // Load pre.scss (Bootstrap variable overrides).
    $prefile = $CFG->dirroot . '/theme/moon/scss/pre.scss';
    if (is_readable($prefile)) {
        $scss .= file_get_contents($prefile);
    }

    // Brand colour from admin settings.
    $brandcolor = $theme->settings->brandcolor ?? '';
    if ($brandcolor) {
        $scss .= '$primary: ' . $brandcolor . ";\n";
    }

    // Custom pre-SCSS from admin settings.
    $prescss = $theme->settings->scsspre ?? '';
    if ($prescss) {
        $scss .= $prescss;
    }

    return $scss;
}

function theme_moon_get_extra_scss($theme) {
    global $CFG;
    $scss = '';

    // Load post.scss (component overrides, dark mode).
    $postfile = $CFG->dirroot . '/theme/moon/scss/post.scss';
    if (is_readable($postfile)) {
        $scss .= file_get_contents($postfile);
    }

    // Custom post-SCSS from admin settings.
    $scss .= $theme->settings->scss ?? '';

    return $scss;
}
